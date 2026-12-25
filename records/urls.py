#-------------- Start Code for data routes -----------------
from django.urls import path
from . import views
urlpatterns = [path("documents/", views.documents, name="portal_documents"),
               path("import-browser/", views.import_browser, name="portal_import_browser"),
               path("clean-browser/", views.clean_browser, name="portal_clean_browser")]
#-------------- End of the code ------------------------------
