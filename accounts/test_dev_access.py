#-------------- Start Code for development access tests -----------------
from django.test import TestCase, override_settings

@override_settings(DEBUG=True, AMS_DEV_OPEN=True, AMS_DEV_OPEN_IPS=["127.0.0.1", "192.168.0.9"],
                   ALLOWED_HOSTS=["testserver"])
class DevelopmentAccessTests(TestCase):
    def test_trusted_client_opens_portal_without_login(self):
        response = self.client.get("/employees/", REMOTE_ADDR="192.168.0.9")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Login is temporarily bypassed")
        self.assertRedirects(self.client.get("/accounts/login/"), "/")

    def test_untrusted_client_and_production_require_login(self):
        response = self.client.get("/", REMOTE_ADDR="192.168.0.50")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/accounts/login/", response.url)
        with override_settings(DEBUG=False):
            self.assertEqual(self.client.get("/").status_code, 302)
        with override_settings(AMS_DEV_OPEN=False):
            self.assertEqual(self.client.get("/").status_code, 302)

    def test_preview_cannot_manage_roots_or_admin(self):
        self.assertEqual(self.client.get("/users/").status_code, 403)
        self.assertEqual(self.client.get("/recovery/sql/").status_code, 403)
        self.assertEqual(self.client.get("/admin/").status_code, 403)
        self.assertEqual(self.client.get("/users/password/").status_code, 403)
#-------------- End of the code ------------------------------
