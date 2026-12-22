#-------------- Start Code for Operations page tests -----------------
from django.test import SimpleTestCase
from django.urls import reverse
from .views import PAGES


class OperationsPageTests(SimpleTestCase):
    def test_all_pages_render_without_database(self):
        for page, (title, _) in PAGES.items():
            with self.subTest(page=page):
                response = self.client.get(reverse("operations_page", args=[page]))
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, title)
                self.assertContains(response, "operations-seed")

    def test_unknown_page_is_rejected(self):
        self.assertEqual(self.client.get(reverse("operations_page", args=["unknown"])).status_code, 404)

    def test_dashboard_uses_original_sample_report(self):
        response = self.client.get("/")
        self.assertContains(response, "Inventory overview")
        self.assertContains(response, "Recent activity")
        self.assertContains(response, "IT-0248")
        self.assertNotContains(response, "live-dashboard")
#-------------- End of the code -------------------
