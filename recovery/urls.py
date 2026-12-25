#-------------- Start Code for recovery routes -----------------
from django.urls import path
from . import views
urlpatterns = [
    path("", views.recovery_status, name="recovery_status"),
    path("sql/", views.sql_backups, name="sql_backups"),
]
#-------------- End of the code ------------------------------
