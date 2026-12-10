#-------------- Start Code for app configuration -----------------
"""Register the dashboard application with Django."""
from django.apps import AppConfig
class DashboardConfig(AppConfig):
    """Configuration for the dashboard app."""
    default_auto_field = "django.db.models.BigAutoField"
    name = "dashboard"
#-------------- End of the code ------------------------------
