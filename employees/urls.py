#-------------- Start Code for Employees URL routing -----------------
"""Route the employee directory page."""
from django.urls import path
from . import views

urlpatterns = [path("", views.employee_list, name="employee_list")]
#-------------- End of the code ------------------------------
