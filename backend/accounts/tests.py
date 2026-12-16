"""Tests for the accounts app."""

from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework.test import APITestCase


User = get_user_model()

PASSWORD = "Walnut-orchard-42"
NEW_PASSWORD = "Another-good-one-9"


# APITestCase gives every test an empty test database and self.client,
# which calls the API without a real server
class AccountTests(APITestCase):
    # Run before every test.
    # Clear the rate-limit counters so one test can't use up the next test's limit.
    def setUp(self):
        cache.clear()

    # --- Helpers ---
    def register(self, email="sam@example.test", password=PASSWORD):
        return self.client.post(
            "/api/auth/register/",
            {"email": email, "password": password, "first_name": "Sam"},
            format="json",
        )

    def login(self, email="sam@example.test", password=PASSWORD):
        return self.client.post(
            "/api/auth/login/", {"email": email, "password": password}, format="json"
        )

    # Send the access token with every request
    def authenticate(self, access):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    # ------ Tests ------

    # Registration creates the user account and hides the password -> 201
    def test_register_creates_user_and_hides_password(self):
        res = self.register()
        self.assertEqual(res.status_code, 201)
        self.assertNotIn("password", res.data["user"])
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)

    # Registration rejects bad input -> 400
    def test_register_rejects_bad_input(self):
        self.register()
        self.assertEqual(self.register().status_code, 400)  # duplicate email
        self.assertEqual(self.register("x@example.test", "short").status_code, 400)
        self.assertEqual(self.register("not-an-email").status_code, 400)

    # Login ignores capital letters -> 200
    def test_login_ignores_email_capitals(self):
        self.register()
        self.assertEqual(self.login("SAM@Example.test").status_code, 200)

    # Login attempt with the wrong password gives error -> 401
    def test_login_with_wrong_password_is_401(self):
        self.register()
        self.assertEqual(self.login(password="nope").status_code, 401)

    # Login required -> 401
    def test_me_requires_login(self):
        self.assertEqual(self.client.get("/api/users/me/").status_code, 401)

    # User can read and update their account -> 200
    def test_user_can_read_and_update_own_account(self):
        self.register()
        self.authenticate(self.login().data["access"])
        res = self.client.get("/api/users/me/")
        self.assertEqual(res.data["email"], "sam@example.test")
        res = self.client.patch(
            "/api/users/me/", {"first_name": "Samira"}, format="json"
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["first_name"], "Samira")

    # Users can't change email to one already in use -> 400
    def test_cannot_change_email_to_one_already_in_use(self):
        self.register()
        self.register("other@example.test")
        self.authenticate(self.login("other@example.test").data["access"])
        res = self.client.patch(
            "/api/users/me/", {"email": "sam@example.test"}, format="json"
        )
        self.assertEqual(res.status_code, 400)

    # Refresh token is replaced at each refresh -> 200
    def test_refresh_token_is_replaced_each_time(self):
        self.register()
        old = self.login().data["refresh"]
        res = self.client.post("/api/auth/refresh/", {"refresh": old}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertNotEqual(res.data["refresh"], old)
        # The old one no longer works -> 401
        res = self.client.post("/api/auth/refresh/", {"refresh": old}, format="json")
        self.assertEqual(res.status_code, 401)

    # Logging out cancels the refresh token -> 204
    def test_logout_cancels_the_refresh_token(self):
        self.register()
        tokens = self.login().data
        self.authenticate(tokens["access"])
        res = self.client.post(
            "/api/auth/logout/", {"refresh": tokens["refresh"]}, format="json"
        )
        self.assertEqual(res.status_code, 204)
        res = self.client.post(
            "/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json"
        )
        self.assertEqual(res.status_code, 401)

    # A user can't log out with someone elses token -> 400
    def test_cannot_log_out_someone_elses_token(self):
        self.register()
        self.register("other@example.test")
        other = self.login("other@example.test").data
        self.authenticate(self.login().data["access"])
        res = self.client.post(
            "/api/auth/logout/", {"refresh": other["refresh"]}, format="json"
        )
        self.assertEqual(res.status_code, 400)

    # Password change:
    def test_password_change(self):
        self.register()
        tokens = self.login().data
        self.authenticate(tokens["access"])
        url = "/api/users/me/password/"
        # Wrong current password is rejected -> 400
        wrong = {"current_password": "wrong", "new_password": NEW_PASSWORD}
        self.assertEqual(self.client.post(url, wrong, format="json").status_code, 400)
        # Correct current password changes it -> 204
        right = {"current_password": PASSWORD, "new_password": NEW_PASSWORD}
        self.assertEqual(self.client.post(url, right, format="json").status_code, 204)
        # Old sessions are signed out, and the old refresh token fails -> 401
        res = self.client.post(
            "/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json"
        )
        self.assertEqual(res.status_code, 401)
        # The new password works for logging in -> 200
        self.assertEqual(self.login(password=NEW_PASSWORD).status_code, 200)

    # A User can delete their account -> 204
    def test_user_can_delete_own_account(self):
        self.register()
        self.authenticate(self.login().data["access"])
        self.assertEqual(self.client.delete("/api/users/me/").status_code, 204)
        self.assertFalse(User.objects.filter(email="sam@example.test").exists())
