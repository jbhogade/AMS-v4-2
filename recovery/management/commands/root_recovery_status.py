#-------------- Start Code for recovery status -----------------
from django.core.management.base import BaseCommand
from recovery.vault import check_vault

class Command(BaseCommand):
    help = "Check protected root recovery entries without exposing credentials."
    def handle(self, *args, **options):
        status = check_vault()
        self.stdout.write("Recovery status: " + status["state"])
        if status.get("message"):
            self.stdout.write(status["message"])
        for name in status.get("missing", []):
            self.stdout.write("Missing account: " + name)
        for name in status.get("stale", []):
            self.stdout.write("Snapshot needs refresh: " + name)
        for name in status.get("conflicts", []):
            self.stdout.write("Identity or role conflict: " + name)
#-------------- End of the code ------------------------------
