#-------------- Start Code for account security events -----------------
from django.contrib.auth.signals import user_logged_in, user_logged_out, user_login_failed
from django.db import DatabaseError
from django.dispatch import receiver
from .models import SecurityEvent

def record_event(actor, action):
    # Never store passwords or the credentials dictionary.
    try:
        SecurityEvent.objects.create(actor=actor[:150], target=actor[:150], action=action)
    except DatabaseError:
        pass

@receiver(user_logged_in)
def login_event(sender, request, user, **kwargs):
    record_event(user.get_username(), "login")

@receiver(user_logged_out)
def logout_event(sender, request, user, **kwargs):
    if user:
        record_event(user.get_username(), "logout")

@receiver(user_login_failed)
def failed_login(sender, credentials, **kwargs):
    record_event(str(credentials.get("username") or "unknown"), "login_failed")
#-------------- End of the code ------------------------------
