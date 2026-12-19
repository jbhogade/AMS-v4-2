#-------------- Start Code for Asset Master preview tests -----------------
from django.test import SimpleTestCase
from django.urls import reverse


class AssetPageTests(SimpleTestCase):
    """Verify that the preview renders without a database connection."""

    def test_asset_page(self):
        response = self.client.get(reverse("asset_list"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Asset Master")
        self.assertContains(response, "Serial Number (optional)")
        self.assertContains(response, "Purchase Site")
        self.assertContains(response, "Current Site")
        self.assertContains(response, "asset-form")

    def test_sidebar_hides_all_items(self):
        response = self.client.get(reverse("asset_list"))
        self.assertContains(response, 'href="/assets/"')
        self.assertNotContains(response, "All items")
#-------------- End of the code -------------------
