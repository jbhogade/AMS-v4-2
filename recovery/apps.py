#-------------- Start Code for recovery app -----------------
from django.apps import AppConfig

class RecoveryConfig(AppConfig):
    name = "recovery"
    def ready(self):
        from . import signals  # Register protected snapshot refresh hooks.
#-------------- End of the code ------------------------------
