#-------------- Start Code for SQL Server backup -----------------
"""Request a SQL Server copy-only backup in an administrator-configured folder."""
import ntpath
import os
import posixpath
import uuid
import pyodbc
from django.db import connection, DatabaseError
from django.utils import timezone
from .models import SqlBackupRun

class BackupError(Exception):
    pass

def backup_directory():
    directory = os.environ.get("AMS_SQL_BACKUP_DIR", "")
    if not directory or chr(0) in directory:
        raise BackupError("Configure AMS_SQL_BACKUP_DIR on the SQL Server host first.")
    if ntpath.isabs(directory) and ntpath.splitdrive(directory)[0]:
        path = ntpath
    elif posixpath.isabs(directory):
        path = posixpath
    else:
        raise BackupError("The SQL backup directory must be an absolute server path.")
    if ".." in directory.replace(chr(92), "/").split("/"):
        raise BackupError("Parent directory segments are not allowed.")
    return directory, path

def available():
    return connection.vendor == "microsoft" and bool(os.environ.get("AMS_SQL_BACKUP_DIR"))

def run_backup(actor):
    if connection.vendor != "microsoft" or connection.settings_dict["NAME"] != "AMS-v4-2":
        raise BackupError("SQL Server must be configured for AMS-v4-2.")
    directory, path = backup_directory()
    stamp = timezone.now().strftime("%Y%m%d-%H%M%S")
    filename = "AMS-v4-2-" + stamp + "-" + uuid.uuid4().hex[:8] + ".bak"
    destination = path.join(directory, filename)
    run = SqlBackupRun.objects.create(actor=actor, filename=filename)
    try:
        # SQL Server resolves this path and writes the file using its service account.
        with connection.cursor() as cursor:
            cursor.execute("DECLARE @destination nvarchar(4000) = %s; "
                "BACKUP DATABASE [AMS-v4-2] TO DISK = @destination WITH COPY_ONLY, CHECKSUM;", [destination])
            while cursor.nextset():
                pass
    except (DatabaseError, pyodbc.Error):
        run.status = "Failed"
        run.finished_at = timezone.now()
        run.save(update_fields=["status", "finished_at"])
        raise BackupError("SQL Server backup failed. Ask your DBA to check SQL permissions and the server folder.") from None
    run.status = "Completed"
    run.finished_at = timezone.now()
    run.save(update_fields=["status", "finished_at"])
    return run
#-------------- End of the code ------------------------------
