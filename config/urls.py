#-------------- Start Code for project URL routing -----------------
"""Route the dashboard and Employees directory."""
from django.contrib import admin
from accounts.login import PortalLoginView
from django.contrib.auth.views import LogoutView
from django.views.generic import TemplateView
from django.urls import include, path
urlpatterns = [
    path("accounts/login/", PortalLoginView.as_view(), name="login"),
    path("accounts/logout/", LogoutView.as_view(), name="logout"),
    path("data/setup/", TemplateView.as_view(template_name="records/setup.html", extra_context={"backend": __import__("django.db", fromlist=["connection"]).connection.vendor}), name="data_setup"),
    path("users/", include("accounts.urls")),
    path("recovery/", include("recovery.urls")),
    path("data/", include("records.urls")),
    path("admin/", admin.site.urls),
    path("employees/", include("employees.urls")),
    path("assets/", include("assets.urls")),
    path("inventory/", include("operations.urls")),
    path("", include("dashboard.urls")),
]
#-------------- End of the code ------------------------------
