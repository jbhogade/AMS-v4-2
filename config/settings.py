#-------------- Start Code for Django settings -----------------
"""Settings for the database-free AMS dashboard and Employees preview."""
from pathlib import Path
import os
BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.environ.get("AMS_SECRET_KEY", "local-development-only-change-before-deployment")
DEBUG = os.environ.get("AMS_DEBUG", "true").lower() == "true"
# Temporary direct access is limited to trusted client IPs in DEBUG mode.
AMS_DEV_OPEN = os.environ.get("AMS_DEV_OPEN", "true").lower() == "true"
AMS_DEV_OPEN_IPS = os.environ.get("AMS_DEV_OPEN_IPS", "127.0.0.1,::1,192.168.0.9").split(",")
ALLOWED_HOSTS = os.environ.get("AMS_ALLOWED_HOSTS", "127.0.0.1,localhost,192.168.0.9").split(",")
INSTALLED_APPS = ["django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes", "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles", "dashboard", "records", "accounts.apps.AccountsConfig", "recovery.apps.RecoveryConfig", "employees.apps.EmployeesConfig", "assets.apps.AssetsConfig", "operations.apps.OperationsConfig"]
MIDDLEWARE = ["django.middleware.security.SecurityMiddleware", "django.contrib.sessions.middleware.SessionMiddleware", "django.middleware.common.CommonMiddleware", "django.middleware.csrf.CsrfViewMiddleware", "django.contrib.auth.middleware.AuthenticationMiddleware", "accounts.dev_access.DevelopmentAccessMiddleware", "django.contrib.auth.middleware.LoginRequiredMiddleware", "accounts.middleware.PasswordChangeRequiredMiddleware", "django.contrib.messages.middleware.MessageMiddleware", "django.middleware.clickjacking.XFrameOptionsMiddleware"]
ROOT_URLCONF = "config.urls"
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "DIRS": [], "APP_DIRS": True, "OPTIONS": {"context_processors": ["django.template.context_processors.request", "django.contrib.auth.context_processors.auth", "django.contrib.messages.context_processors.messages", "operations.availability.portal_availability", "accounts.context.account_context", "recovery.context.recovery_notice"]}}]
WSGI_APPLICATION = "config.wsgi.application"
# Select SQL Server explicitly; SQLite provides a local development fallback.
DB_ENGINE = os.environ.get("AMS_DB_ENGINE", "sqlite").lower()
if DB_ENGINE == "sqlserver":
    if not os.environ.get("AMS_SQL_SERVER"):
        raise RuntimeError("Set AMS_SQL_SERVER when AMS_DB_ENGINE=sqlserver.")
    DATABASES = {"default": {
        "ENGINE": "mssql", "NAME": "AMS-v4-2",
        "HOST": os.environ["AMS_SQL_SERVER"],
        "USER": os.environ.get("AMS_SQL_USER", ""),
        "PASSWORD": os.environ.get("AMS_SQL_PASSWORD", ""),
        "OPTIONS": {
            "driver": os.environ.get("AMS_SQL_DRIVER", "ODBC Driver 18 for SQL Server"),
            "extra_params": "Encrypt=yes;TrustServerCertificate=" + os.environ.get("AMS_SQL_TRUST_CERTIFICATE", "no"),
        },
    }}
elif DB_ENGINE == "sqlite":
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}
else:
    raise RuntimeError("AMS_DB_ENGINE must be sqlite or sqlserver.")
# Apply Django password validation to new and changed project passwords.
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 12}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
LOGIN_URL = "/accounts/login/"
LOGIN_REDIRECT_URL = "/"
LOGOUT_REDIRECT_URL = "/accounts/login/"
LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True
STATIC_URL = "static/"
DATA_UPLOAD_MAX_MEMORY_SIZE = 25 * 1024 * 1024
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
#-------------- End of the code ------------------------------

