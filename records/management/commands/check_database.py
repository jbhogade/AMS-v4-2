#-------------- Start Code for connection verification -----------------
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, DatabaseError

class Command(BaseCommand):
    help = "Verify the configured database and report its backend."
    def handle(self, *args, **options):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except DatabaseError as exc:
            raise CommandError("Connection failed. Check database settings and server access.") from exc
        self.stdout.write(self.style.SUCCESS("Database connection OK: " + connection.vendor))
#-------------- End of the code ------------------------------
