#-------------- Start Code for sign-in throttling -----------------
"""Limit repeated failed sign-ins during local development."""
import hashlib
from django.contrib.auth.views import LoginView
from django.contrib.auth.decorators import login_not_required
from django.utils.decorators import method_decorator
from django.core.cache import cache
from django.http import HttpResponse

WINDOW = 15 * 60

def attempt_keys(username, ip):
    def key(value):
        return "ams-login-" + hashlib.sha256(value.encode()).hexdigest()
    return ((key("user:" + username.strip().casefold()), 5), (key("ip:" + ip), 30))

@method_decorator(login_not_required, name="dispatch")
class PortalLoginView(LoginView):
    def dispatch(self, request, *args, **kwargs):
        username = str(request.POST.get("username", ""))
        self.attempts = attempt_keys(username, request.META.get("REMOTE_ADDR", "unknown"))
        if request.method == "POST" and any(cache.get(key, 0) >= limit for key, limit in self.attempts):
            response = HttpResponse("Too many sign-in attempts. Try again in 15 minutes.", status=429)
            response["Retry-After"] = str(WINDOW)
            return response
        return super().dispatch(request, *args, **kwargs)

    def form_invalid(self, form):
        for key, _ in self.attempts:
            if not cache.add(key, 1, WINDOW):
                try:
                    cache.incr(key)
                except ValueError:
                    cache.set(key, 1, WINDOW)
        return super().form_invalid(form)

    def form_valid(self, form):
        for key, _ in self.attempts:
            cache.delete(key)
        return super().form_valid(form)
#-------------- End of the code ------------------------------
