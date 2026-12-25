#-------------- Start Code for authorized root recovery -----------------
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import identify_hasher
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from accounts.models import AccountProfile, SecurityEvent
from recovery.vault import ROOT_ROLES, VaultError, read_vault, refresh_vault

class Command(BaseCommand):
    help = "Restore one missing root account from the encrypted recovery backup."
    def add_arguments(self, parser):
        parser.add_argument("username")
        parser.add_argument("--confirm", action="store_true", help="Confirm restoration of this account.")
    def handle(self, *args, **options):
        if not options["confirm"]:
            raise CommandError("Review the missing account and pass --confirm to restore it.")
        try:
            data = read_vault()
        except VaultError as exc:
            raise CommandError(str(exc)) from None
        name = options["username"]
        entry = next((v for k, v in data["accounts"].items() if k.casefold() == name.casefold()), None)
        if not entry or entry.get("role") not in ROOT_ROLES:
            raise CommandError("No protected root entry exists for that username.")
        User = get_user_model()
        if User.objects.filter(username__iexact=entry["username"]).exists():
            raise CommandError("The account already exists. No changes were made.")
        try:
            identify_hasher(entry["password_hash"])
        except (ValueError, KeyError):
            raise CommandError("The saved password hash is unsupported.") from None
        with transaction.atomic():
            user = User(username=entry["username"], password=entry["password_hash"],
                        first_name=entry.get("first_name", ""), last_name=entry.get("last_name", ""),
                        email=entry.get("email", ""), is_active=True,
                        is_superuser=bool(entry.get("is_superuser")), is_staff=bool(entry.get("is_superuser")))
            user.save()
            AccountProfile.objects.create(user=user, role=entry["role"], site=entry.get("site", ""),
                                          must_change_password=True)
            SecurityEvent.objects.create(actor="local recovery command", target=user.username, action="root_recovery")
        try:
            refresh_vault(restored=(user.username,))
        except VaultError:
            raise CommandError("Account restored, but the recovery backup could not be refreshed. Review recovery status.") from None
        self.stdout.write(self.style.SUCCESS("Account restored. A password change is required at sign-in."))
#-------------- End of the code ------------------------------
