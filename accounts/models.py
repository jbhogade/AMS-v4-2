#-------------- Start Code for AMS account roles -----------------
"""Project-specific account metadata and security audit events."""
from django.conf import settings
from django.db import models

class Role(models.TextChoices):
    VIEWER = "viewer", "Viewer (Read-Only)"
    STANDARD = "standard", "Standard User"
    ADMIN = "admin", "Admin"
    SUPER_ROOT = "super_root", "Super Root"
    SUPREME_ROOT = "supreme_root", "Supreme Root"

class AccountProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="ams_profile")
    role = models.CharField(max_length=24, choices=Role.choices, default=Role.VIEWER)
    site = models.CharField(max_length=160, blank=True)
    must_change_password = models.BooleanField(default=True)

class SecurityEvent(models.Model):
    # Store account identifiers as text so the audit survives account deletion.
    at = models.DateTimeField(auto_now_add=True)
    actor = models.CharField(max_length=150)
    target = models.CharField(max_length=150)
    action = models.CharField(max_length=40)
    detail = models.CharField(max_length=160, blank=True)
    class Meta:
        ordering = ["-at"]
#-------------- End of the code ------------------------------
