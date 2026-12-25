#-------------- Start Code for account routes -----------------
from django.urls import path
from . import views
urlpatterns = [
    path("", views.user_master, name="user_master"),
    path("new/", views.account_edit, name="account_create"),
    path("<int:pk>/edit/", views.account_edit, name="account_edit"),
    path("<int:pk>/status/", views.account_status, name="account_status"),
    path("password/", views.account_password_change, name="account_password_change"),
]
#-------------- End of the code ------------------------------
