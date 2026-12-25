#-------------- Start Code for recovery refresh hooks -----------------
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver
from accounts.models import AccountProfile
from .vault import refresh_if_enabled

@receiver(post_save, sender=AccountProfile)
def profile_changed(sender, instance, **kwargs):
    transaction.on_commit(lambda: refresh_if_enabled(instance.user.username))

@receiver(post_save, sender=get_user_model())
def user_changed(sender, instance, update_fields=None, **kwargs):
    # Signing in updates last_login and must not overwrite a recovery snapshot.
    if update_fields is not None and set(update_fields) <= {"last_login"}:
        return
    transaction.on_commit(lambda: refresh_if_enabled(instance.username))
#-------------- End of the code ------------------------------
