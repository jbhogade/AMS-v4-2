#-------------- Start Code for temporary local development access -----------------
"""Open the portal on trusted development clients while DEBUG is enabled."""
from ipaddress import ip_address
from types import SimpleNamespace
from django.contrib.auth.models import AnonymousUser
from django.http import HttpResponseForbidden
from django.conf import settings
from django.shortcuts import redirect
from .models import Role

class DevelopmentVisitor(AnonymousUser):
    """An in-memory Admin preview identity with no stored account or staff rights."""
    is_authenticated = True
    is_anonymous = False
    is_active = True
    is_dev_preview = True
    username = "Local development"
    ams_profile = SimpleNamespace(role=Role.ADMIN, must_change_password=False)

    def get_username(self):
        return self.username

    def __str__(self):
        return self.username

def trusted_client(request):
    if not settings.DEBUG or not settings.AMS_DEV_OPEN:
        return False
    try:
        remote = ip_address(request.META.get("REMOTE_ADDR", ""))
        allowed = {ip_address(item.strip()) for item in settings.AMS_DEV_OPEN_IPS if item.strip()}
        return remote in allowed
    except ValueError:
        return False

class DevelopmentAccessMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if trusted_client(request):
            # Validate the Host header before granting development access.
            request.get_host()
            if request.path_info in (settings.LOGIN_URL, "/accounts/logout/"):
                return redirect("dashboard")
            if not request.user.is_authenticated:
                request.user = DevelopmentVisitor()
            if getattr(request.user, "is_dev_preview", False):
                if request.path_info.startswith("/admin/") or request.path_info == "/users/password/":
                    return HttpResponseForbidden("Account security settings require a signed-in account.")
        return self.get_response(request)
#-------------- End of the code ------------------------------
