# AMS-v4-2 setup

## Requirements

- Windows with Python 3.12 and VS Code or another terminal.
- For SQL Server testing, a reachable SQL Server instance and Microsoft ODBC Driver 18 for SQL Server.
- A SQL Server login or Windows account with access to the database. Creating it requires CREATE DATABASE permission.

## Install

Open the project folder in VS Code and use its PowerShell terminal.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

If the virtual environment already exists, skip its creation.

## Local testing with SQLite

SQLite is the default when AMS_DB_ENGINE is unset. It uses a local db.sqlite3 file and does not test SQL Server.

```powershell
$env:AMS_DB_ENGINE = "sqlite"
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py check_database
.\.venv\Scripts\python.exe manage.py create_ams_root
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8014
```

Open http://127.0.0.1:8014/ and sign in with the account you created. Do not commit the database file. Run create_ams_root once to create the first project account.

## SQL Server testing

Ask your database administrator for the instance name and an authorized login. Replace the example instance below. The database name is fixed to AMS-v4-2.

```powershell
$env:AMS_DB_ENGINE = "sqlserver"
$env:AMS_SQL_SERVER = "SERVERNAME\INSTANCE"
$env:AMS_SQL_DRIVER = "ODBC Driver 18 for SQL Server"
$env:AMS_SQL_TRUST_CERTIFICATE = "no"
```

Windows authentication is used when AMS_SQL_USER is unset. For SQL authentication, set AMS_SQL_USER and AMS_SQL_PASSWORD in the current terminal using your organization's approved secret-handling process. Never commit passwords.

If the server uses a development-only self-signed certificate, ask your administrator whether setting AMS_SQL_TRUST_CERTIFICATE to "yes" is appropriate for this test. Prefer a trusted certificate.

```powershell
# Skip creation if the database already exists.
.\.venv\Scripts\python.exe manage.py create_ams_database
.\.venv\Scripts\python.exe manage.py check_database
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py create_ams_root
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8014
```

The creation command checks for an existing database and leaves it intact. Migrations create the Django tables in the selected database. A SQL Server administrator can create the database instead. If a connection fails, check the instance name, network access, ODBC driver, credentials and certificate configuration.

## Existing browser records

The new database starts empty. On the same browser and exact address used for the old portal, open **Data setup** in the top right and select **Import this browserÃ¢â‚¬â„¢s records**. Import is available only before the first database save. Known unchanged sample rows are skipped. Records referenced by retained assignments are kept conservatively. The original browser storage is retained during import. To remove the known sample rows from that browser too, use **Remove known samples from this browser** on the same Data setup page after verifying your records.

Browser storage is specific to the scheme, host and port. If the old portal used a different address, its browser data will not be visible at the new address. Export your records from the old portal and use the existing Excel/CSV import tools if needed.

Employee and Asset Master support their existing templates, imports and exports. The sidebar sections previously marked Under Process remain unavailable.

## Verification

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py check_database
.\.venv\Scripts\python.exe manage.py test
```

Tests use a separate test database. With SQL Server, the configured account needs permission to create and drop the test database or an administrator-provided test database configuration.

## Notes

The portal now requires a Django sign-in. Roles are enforced by the Django server. This development server is for local testing. Use a strong AMS_SECRET_KEY, disable debug, configure allowed hosts, review permissions and arrange secure hosting before wider deployment. Keep backups of real data.

The browser adapter currently saves collections with revision checks. Large imports and concurrent usage need performance and permission review before production use.

## User Master and roles

After migrating, run `python manage.py create_ams_root` in the project terminal to create the first Supreme Root. Enter a new AMS-v4-2 username, full name, site and a unique password when prompted. No AMS-Test credentials are copied or seeded. Choose credentials different from those used in AMS-Test. The projects do not exchange passwords, so cross-project password reuse cannot be checked automatically.

Sign in and open **User Master** in Administration. Super Root and Supreme Root can create accounts, select a role and site, edit details, reset passwords and activate or deactivate eligible accounts. Only Supreme Root can manage Supreme Root accounts. The app protects the signed-in account and restricts deactivation of root accounts. New accounts must change their temporary password on first sign-in. Passwords must be at least 12 characters and pass Django validation.

| Role | Access |
| --- | --- |
| Viewer (Read-Only) | Read portal records |
| Standard User | Read and change business records |
| Admin | Standard access and master lookup changes |
| Super Root | Admin access and management of eligible user accounts |
| Supreme Root | Full application role access and protected account management |

Django superusers remain supported as bootstrap accounts. Site is account metadata and does not limit which site's records a user can see. Sign-in failures are throttled using the local process cache. A shared cache and further security review are needed for multi-process deployment.

## Protected root recovery and SQL backups

Run migrations first. Recovery is disabled until you configure and initialize the external encrypted vault. Your existing users are not changed by initialization.

### Root recovery setup

1. Ask IT to create an external folder with access restricted to the application service account and authorized recovery administrators. Keep it outside the project and OneDrive sync folders.
2. Generate a Fernet key once with the command below. Store it in your organization's secret manager and keep a separately protected recovery copy. Never commit the key or regenerate it for an existing vault.

```powershell
.\.venv\Scripts\python.exe -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

3. Supply the same key securely to the application process and authorized recovery terminal. Set the file path and key in the environment. Do not paste the key into source files or shell history.

```powershell
$env:AMS_RECOVERY_FILE = "C:\ProgramData\AMS-v4-2-Recovery\roots.vault"
$env:AMS_RECOVERY_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Recovery key' -AsSecureString)).Password
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py backup_root_recovery
.\.venv\Scripts\python.exe manage.py root_recovery_status
```

The vault contains encrypted root account details and password hashes. The application refreshes the initialized vault after supported account changes. Protect the key and vault separately, restrict folder ACLs, and keep versioned offline copies. This file-based mechanism is intended for a single application instance. Coordinate a shared, locked secret store for multiple instances.

If a protected account is deleted directly in SQL, remaining root users see a warning under **Root Recovery**. If all roots are gone, use the local status command. Review the incident and restore only the intended missing account from an authorized terminal with the key.

```powershell
.\.venv\Scripts\python.exe manage.py root_recovery_status
.\.venv\Scripts\python.exe manage.py recover_ams_root USERNAME --confirm
```

The command refuses to overwrite existing accounts and requires a password change at the next sign-in. For a deliberately deleted account, remove its recovery entry after review with `backup_root_recovery --forget-missing USERNAME`. Portal deactivation or demotion removes the corresponding recovery entry when the vault is available. Verify recovery status after account changes. Recovery does not restore sessions or Django group permissions.

### SQL Server full backup

Set `AMS_DB_ENGINE=sqlserver` and the SQL connection settings from the SQL Server testing section. Ask your DBA to provision a protected folder on the SQL Server host and give the SQL Server service account write access. The SQL login used by Django needs backup permission for AMS-v4-2.

```powershell
$env:AMS_SQL_BACKUP_DIR = "D:\SQLBackups\AMS-v4-2"
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8014
```

Sign in as Super Root or Supreme Root and open **Administration → SQL Database Backup**. The page requests a full COPY_ONLY, CHECKSUM backup and records the outcome. SQL Server writes the .bak file to the configured server path. SQLite does not support this SQL backup action.

Backups contain sensitive data. Restrict access, copy backups to a separate protected location and test restoration with your DBA in a separate database. Configure scheduled backups and transaction-log backups with IT according to your recovery requirements. The portal does not schedule backups or restore a full database.

## Temporary direct development access

In DEBUG mode, trusted client IPs open the portal without signing in. The temporary identity has Admin-level access to business records and master lookups. User Master, root recovery, SQL backup and Django admin remain protected. This mode is for trusted local testing only.

The default trusted addresses are 127.0.0.1, ::1 and 192.168.0.9. To allow another specific development client, set AMS_DEV_OPEN_IPS to a comma-separated list of client IPs and include the server host in AMS_ALLOWED_HOSTS. Forwarded IP headers are not trusted.

To restore normal login, set $env:AMS_DEV_OPEN = "false" and restart Django. DEBUG=false also disables the bypass. Environment settings apply to the terminal process running Django. Do not expose the development server or use bypass mode with sensitive data.
