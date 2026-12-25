#-------------- Start Code for first AMS account -----------------
"""Create a separate project account interactively without default credentials."""
from getpass import getpass
from django.contrib.auth import get_user_model, password_validation
from django.core.management.base import BaseCommand, CommandError
from django.core.exceptions import ValidationError
from django.db import transaction
from accounts.models import AccountProfile, Role, SecurityEvent

class Command(BaseCommand):
    help = "Create an AMS-v4-2 Supreme Root account interactively."
    def handle(self, *args, **options):
        User = get_user_model()
        username = input("New AMS-v4-2 username: ").strip()
        name = input("Full name: ").strip()
        site = input("Site: ").strip()
        if not username or not name or not site or len(username) > 150 or len(name) > 150 or len(site) > 160:
            raise CommandError("A valid username, full name and site are required.")
        if User.objects.filter(username__iexact=username).exists():
            raise CommandError("This username already exists in AMS-v4-2.")
        password = getpass("New password: ")
        if password != getpass("Confirm password: "):
            raise CommandError("Passwords do not match.")
        user = User(username=username, first_name=name)
        try:
            User._meta.get_field("username").clean(username, user)
            password_validation.validate_password(password, user)
        except ValidationError as exc:
            raise CommandError(" ".join(exc.messages)) from exc
        with transaction.atomic():
            user.set_password(password)
            user.save()
            AccountProfile.objects.create(user=user, role=Role.SUPREME_ROOT, site=site, must_change_password=False)
            SecurityEvent.objects.create(actor=username, target=username, action="bootstrap")
        self.stdout.write(self.style.SUCCESS("AMS-v4-2 Supreme Root account created."))
#-------------- End of the code ------------------------------
