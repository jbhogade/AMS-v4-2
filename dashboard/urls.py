#-------------- Start Code for dashboard URL routes -----------------
"""Routes for the initial dashboard page."""
from django.urls import path
from . import views
urlpatterns = [path("", views.dashboard, name="dashboard")]
#-------------- End of the code ------------------------------
