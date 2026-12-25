#-------------- Start Code for Operations page tests -----------------
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from django.utils.html import escape
from .views import PAGES
from .availability import UNDER_PROCESS_PAGES

class OperationsPageTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_user(username="tester"))

    def test_all_pages_render(self):
        for page, (title, _) in PAGES.items():
            with self.subTest(page=page):
                response = self.client.get(reverse("operations_page", args=[page]))
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, escape(title))
                if page in UNDER_PROCESS_PAGES:
                    self.assertContains(response, "Under Process")
                    self.assertNotContains(response, "operations-seed")
                else:
                    self.assertContains(response, "operations-seed")

    def test_unknown_page_is_rejected(self):
        self.assertEqual(self.client.get(reverse("operations_page", args=["unknown"])).status_code, 404)

    def test_dashboard_starts_empty(self):
        response = self.client.get("/")
        self.assertContains(response, "Inventory overview")
        self.assertContains(response, "Recent activity")
        self.assertContains(response, "No inventory records yet.")
        self.assertNotContains(response, "IT-0248")
#-------------- End of the code ------------------------------
