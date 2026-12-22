#-------------- Start Code for project URL routing -----------------
"""Route the dashboard and Employees directory."""
from django.contrib import admin
from django.urls import include, path
urlpatterns = [
    path("admin/", admin.site.urls),
    path("employees/", include("employees.urls")),
    path("assets/", include("assets.urls")),
    path("inventory/", include("operations.urls")),
    path("", include("dashboard.urls")),
]
#-------------- End of the code ------------------------------
