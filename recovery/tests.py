#-------------- Start Code for recovery verification -----------------
import os
import tempfile
from io import StringIO
from pathlib import Path
from unittest.mock import patch, MagicMock
from cryptography.fernet import Fernet
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management import call_command, CommandError
from django.test import TestCase
from accounts.models import AccountProfile, Role
from . import vault
from .models import SqlBackupRun
from .sql_backup import BackupError, backup_directory, run_backup

User = get_user_model()

class RecoveryTests(TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.env = patch.dict(os.environ, {"AMS_RECOVERY_FILE": str(Path(self.temp.name) / "roots.vault"),
                                          "AMS_RECOVERY_KEY": Fernet.generate_key().decode()})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.root = User.objects.create_user(username="root-test", password="Example!Secret12345")
        AccountProfile.objects.create(user=self.root, role=Role.SUPREME_ROOT, site="Test", must_change_password=False)

    def test_restore_missing_account_requires_confirmation_and_changes_password(self):
        vault.refresh_vault(initialize=True)
        path, _ = vault.vault_config()
        self.assertNotIn(self.root.password.encode(), path.read_bytes())
        User.objects.filter(pk=self.root.pk).delete()
        self.assertEqual(vault.check_vault()["missing"], ["root-test"])
        with self.assertRaises(CommandError):
            call_command("recover_ams_root", "root-test", stdout=StringIO())
        call_command("recover_ams_root", "root-test", confirm=True, stdout=StringIO())
        restored = User.objects.get(username="root-test")
        self.assertTrue(restored.check_password("Example!Secret12345"))
        self.assertTrue(restored.ams_profile.must_change_password)
        self.assertEqual(vault.check_vault()["missing"], [])
        with self.assertRaises(CommandError):
            call_command("recover_ams_root", "root-test", confirm=True, stdout=StringIO())

    def test_deactivation_preserved_until_explicit_retirement(self):
        vault.refresh_vault(initialize=True)
        User.objects.filter(pk=self.root.pk).update(is_active=False)
        vault.refresh_vault()
        self.assertEqual(vault.check_vault()["conflicts"], ["root-test"])
        vault.refresh_if_enabled("root-test", retire=True)
        self.assertEqual(vault.read_vault()["accounts"], {})

    def test_missing_entry_survives_refresh(self):
        vault.refresh_vault(initialize=True)
        User.objects.filter(pk=self.root.pk).delete()
        vault.refresh_vault(initialize=True)
        self.assertEqual(vault.check_vault()["missing"], ["root-test"])

    def test_repository_path_rejected(self):
        with patch.dict(os.environ, {"AMS_RECOVERY_FILE": str(Path(settings.BASE_DIR) / "roots.vault")}):
            with self.assertRaises(vault.VaultError):
                vault.vault_config()

    def test_backup_pages_require_root_and_sql_is_not_available_on_sqlite(self):
        viewer = User.objects.create_user(username="viewer")
        self.client.force_login(viewer)
        self.assertEqual(self.client.get("/recovery/sql/").status_code, 403)
        self.assertEqual(self.client.post("/recovery/sql/").status_code, 403)
        self.client.force_login(self.root)
        self.assertEqual(self.client.get("/recovery/").status_code, 200)
        self.assertContains(self.client.post("/recovery/sql/"), "SQL Server must be configured")
        self.assertEqual(SqlBackupRun.objects.count(), 0)

    def test_backup_directory_rejects_relative_paths(self):
        for directory in ("relative", "C:/backups/../other", ""):
            with patch.dict(os.environ, {"AMS_SQL_BACKUP_DIR": directory}):
                with self.assertRaises(BackupError):
                    backup_directory()

    def test_sql_backup_records_success(self):
        fake = MagicMock()
        fake.vendor = "microsoft"
        fake.settings_dict = {"NAME": "AMS-v4-2"}
        cursor = fake.cursor.return_value.__enter__.return_value
        cursor.nextset.return_value = False
        with patch("recovery.sql_backup.connection", fake), patch.dict(os.environ, {"AMS_SQL_BACKUP_DIR": "C:/AMSBackups"}):
            run = run_backup("root-test")
        self.assertEqual(run.status, "Completed")
        self.assertIn("COPY_ONLY, CHECKSUM", cursor.execute.call_args.args[0])
#-------------- End of the code ------------------------------

    def test_password_change_refreshes_snapshot_after_commit(self):
        vault.refresh_vault(initialize=True)
        with self.captureOnCommitCallbacks(execute=True):
            self.root.set_password("Updated!Secret12345")
            self.root.save()
        self.assertEqual(vault.check_vault()["stale"], [])
        self.assertEqual(vault.read_vault()["accounts"]["root-test"]["password_hash"], self.root.password)

    def test_sql_failure_is_recorded(self):
        import pyodbc
        fake = MagicMock()
        fake.vendor = "microsoft"
        fake.settings_dict = {"NAME": "AMS-v4-2"}
        cursor = fake.cursor.return_value.__enter__.return_value
        cursor.execute.side_effect = pyodbc.Error("test failure")
        with patch("recovery.sql_backup.connection", fake), patch.dict(os.environ, {"AMS_SQL_BACKUP_DIR": "C:/AMSBackups"}):
            with self.assertRaises(BackupError):
                run_backup("root-test")
        self.assertEqual(SqlBackupRun.objects.get().status, "Failed")
