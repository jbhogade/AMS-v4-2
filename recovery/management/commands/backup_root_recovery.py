#-------------- Start Code for protected recovery backup -----------------
from django.core.management.base import BaseCommand, CommandError
from recovery.vault import VaultError, refresh_vault
from accounts.models import SecurityEvent

class Command(BaseCommand):
    help = "Create or refresh the encrypted root recovery backup outside the project."
    def add_arguments(self, parser):
        parser.add_argument("--forget-missing", action="append", default=[], metavar="USERNAME",
                            help="Explicitly discard one missing account's recovery entry.")
    def handle(self, *args, **options):
        try:
            count = refresh_vault(initialize=True, forget=options["forget_missing"])
        except VaultError as exc:
            raise CommandError(str(exc)) from None
        for name in options["forget_missing"]:
            SecurityEvent.objects.create(actor="local recovery command", target=name, action="recovery_forget")
        self.stdout.write(self.style.SUCCESS(f"Encrypted recovery backup ready for {count} account(s)."))
#-------------- End of the code ------------------------------
