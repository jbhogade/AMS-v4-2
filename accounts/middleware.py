#-------------- Start Code for first sign-in protection -----------------
from django.shortcuts import redirect
from django.urls import reverse

class PasswordChangeRequiredMiddleware:
    """Require a new password after account creation or an administrator reset."""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = request.user
        profile = getattr(user, "ams_profile", None) if user.is_authenticated else None
        allowed = {reverse("account_password_change"), reverse("logout"), reverse("login")}
        if profile and profile.must_change_password and request.path not in allowed and not request.path.startswith("/static/"):
            return redirect("account_password_change")
        return self.get_response(request)
#-------------- End of the code ------------------------------
