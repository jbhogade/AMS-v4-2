#-------------- Start Code for Operations routes -----------------
from django.urls import path
from . import views

urlpatterns = [path("<slug:page>/", views.portal_page, name="operations_page")]
#-------------- End of the code -------------------
