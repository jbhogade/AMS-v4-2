#-------------- Start Code for Asset Master tests -----------------
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

class AssetPageTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_user(username="tester"))

    def test_asset_page(self):
        response = self.client.get(reverse("asset_list"))
        self.assertContains(response, "Asset Master")
        self.assertContains(response, "Serial Number (optional)")
        self.assertContains(response, "Purchase Site")
        self.assertContains(response, "Current Site")
        self.assertContains(response, "asset-form")

    def test_sidebar_hides_all_items(self):
        response = self.client.get(reverse("asset_list"))
        self.assertContains(response, 'href="/assets/"')
        self.assertNotContains(response, "All items")
#-------------- End of the code ------------------------------
