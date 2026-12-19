#-------------- Start Code for Asset Master app configuration -----------------
from django.apps import AppConfig


class AssetsConfig(AppConfig):
    """Register the Asset Master templates and static files with Django."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "assets"
#-------------- End of the code -------------------
