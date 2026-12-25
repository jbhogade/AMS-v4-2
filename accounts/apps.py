#-------------- Start Code for account app -----------------
from django.apps import AppConfig

class AccountsConfig(AppConfig):
    name = "accounts"

    def ready(self):
        from . import signals  # Register authentication audit handlers.
#-------------- End of the code ------------------------------
