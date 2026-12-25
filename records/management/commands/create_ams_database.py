#-------------- Start Code for SQL Server database creation -----------------
import os
from django.core.management.base import BaseCommand, CommandError

class Command(BaseCommand):
    help = "Create AMS-v4-2 on the configured SQL Server if it does not already exist."
    def handle(self, *args, **options):
        if os.environ.get("AMS_DB_ENGINE", "").lower() != "sqlserver":
            raise CommandError("Set AMS_DB_ENGINE=sqlserver and SQL Server connection variables first.")
        import pyodbc
        def quote(value):
            return "{" + str(value).replace("}", "}}") + "}"
        server = os.environ.get("AMS_SQL_SERVER", "")
        if not server:
            raise CommandError("Set AMS_SQL_SERVER to the SQL Server instance.")
        driver = os.environ.get("AMS_SQL_DRIVER", "ODBC Driver 18 for SQL Server")
        parts = ["DRIVER=" + quote(driver), "SERVER=" + quote(server), "DATABASE=master", "Encrypt=yes",
                 "TrustServerCertificate=" + os.environ.get("AMS_SQL_TRUST_CERTIFICATE", "no")]
        user = os.environ.get("AMS_SQL_USER")
        if user:
            parts += ["UID=" + quote(user), "PWD=" + quote(os.environ.get("AMS_SQL_PASSWORD", ""))]
        else:
            parts += ["Trusted_Connection=yes"]
        try:
            with pyodbc.connect(";".join(parts), autocommit=True, timeout=10) as db:
                cursor = db.cursor()
                cursor.execute("SELECT DB_ID(?)", "AMS-v4-2")
                if cursor.fetchone()[0] is not None:
                    self.stdout.write("Database AMS-v4-2 already exists. No changes made.")
                    return
                cursor.execute("CREATE DATABASE [AMS-v4-2]")
        except pyodbc.Error as exc:
            raise CommandError("Could not create the database. Check instance access and CREATE DATABASE permission.") from exc
        self.stdout.write(self.style.SUCCESS("Created database AMS-v4-2. Run migrate next."))
#-------------- End of the code ------------------------------
