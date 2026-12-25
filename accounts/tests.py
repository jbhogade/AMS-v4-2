#-------------- Start Code for account role tests -----------------
from django.contrib.auth import get_user_model
from django.test import TestCase
from .models import AccountProfile, Role, SecurityEvent

User = get_user_model()

class AccountTests(TestCase):
    def make_user(self, name, role, must_change=False):
        user = User.objects.create_user(username=name, password="Unusual!Passphrase872")
        AccountProfile.objects.create(user=user, role=role, site="Test site", must_change_password=must_change)
        return user

    def test_root_creates_separate_account_and_first_login_requires_change(self):
        root = self.make_user("root-v4", Role.SUPREME_ROOT)
        self.client.force_login(root)
        response = self.client.post("/users/new/", {"username": "user-v4", "full_name": "Test User",
            "role": Role.STANDARD, "site": "Test site", "email": "", "password": "Different!Secret789"})
        self.assertRedirects(response, "/users/")
        user = User.objects.get(username="user-v4")
        self.assertTrue(user.check_password("Different!Secret789"))
        self.assertTrue(user.ams_profile.must_change_password)
        self.assertTrue(SecurityEvent.objects.filter(action="create", target="user-v4").exists())
        self.client.logout()
        login = self.client.post("/accounts/login/", {"username": "user-v4", "password": "Different!Secret789"})
        self.assertEqual(login.status_code, 302)
        self.assertRedirects(self.client.get("/"), "/users/password/")
        response = self.client.post("/users/password/", {"old_password": "Different!Secret789",
            "new_password1": "Fresh!Passphrase908", "new_password2": "Fresh!Passphrase908"})
        self.assertRedirects(response, "/")
        user.ams_profile.refresh_from_db()
        self.assertFalse(user.ams_profile.must_change_password)

    def test_viewer_cannot_manage_or_write(self):
        viewer = self.make_user("viewer-v4", Role.VIEWER)
        self.client.force_login(viewer)
        self.assertEqual(self.client.get("/users/").status_code, 403)
        self.assertEqual(self.client.post("/data/documents/", '{"key":"ams-asset-master-v1","value":{"assets":[]},"revision":0}', content_type="application/json").status_code, 403)
        self.assertEqual(self.client.get("/assets/").status_code, 200)

    def test_super_root_cannot_assign_or_manage_supreme_root(self):
        manager = self.make_user("super-v4", Role.SUPER_ROOT)
        supreme = self.make_user("supreme-v4", Role.SUPREME_ROOT)
        self.client.force_login(manager)
        self.assertEqual(self.client.get(f"/users/{supreme.pk}/edit/").status_code, 403)
        self.assertEqual(self.client.post(f"/users/{supreme.pk}/status/").status_code, 403)
        response = self.client.post("/users/new/", {"username": "forbidden", "full_name": "Test",
            "role": Role.SUPREME_ROOT, "site": "Site", "password": "Different!Secret789"})
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(username="forbidden").exists())

    def test_cannot_deactivate_own_or_supreme_account(self):
        root = self.make_user("root-v4", Role.SUPREME_ROOT)
        self.client.force_login(root)
        self.assertEqual(self.client.post(f"/users/{root.pk}/status/").status_code, 403)
        root.refresh_from_db()
        self.assertTrue(root.is_active)
#-------------- End of the code ------------------------------

    def test_login_throttle(self):
        from django.core.cache import cache
        from .login import attempt_keys
        self.assertEqual(self.client.get("/accounts/login/").status_code, 200)
        key = attempt_keys("locked", "127.0.0.1")[0][0]
        cache.set(key, 5, 900)
        try:
            self.assertEqual(self.client.post("/accounts/login/", {"username": "locked", "password": "invalid"}).status_code, 429)
        finally:
            cache.delete(key)

    def test_standard_cannot_change_master_lookups(self):
        import json
        user = self.make_user("standard-v4", Role.STANDARD)
        self.client.force_login(user)
        data = {"key": "ams-asset-master-v1", "revision": 0,
                "value": {"assets": [], "lookups": {"category": [{"name": "IT"}]}}}
        response = self.client.post("/data/documents/", json.dumps(data), content_type="application/json")
        self.assertEqual(response.status_code, 403)
