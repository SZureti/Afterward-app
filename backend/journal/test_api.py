"""API tests: CRUD works, and nobody can reach another user's journal."""

from accounts.models import User
from rest_framework.test import APITestCase

from .models import Meal, Symptom

# Sample date and time for the tests
# Meals need eaten_at
# Symptoms need started_at
WHEN = "2026-12-17T12:00:00Z"


class JournalApiTests(APITestCase):
    # Two users. "owner" has one meal, one food and one symptom.
    def setUp(self):
        self.owner = User.objects.create_user("owner@example.com", "made-up-pass-123")
        self.other = User.objects.create_user("other@example.com", "made-up-pass-123")
        self.client.force_authenticate(self.owner)

        self.meal = self.client.post(
            "/api/meals/", {"name": "Lunch", "eaten_at": WHEN}, format="json"
        ).data
        self.meal_url = f"/api/meals/{self.meal['id']}/"
        self.items_url = f"{self.meal_url}items/"

        self.item = self.client.post(
            self.items_url, {"food_name": "Rice"}, format="json"
        ).data
        self.item_url = f"{self.items_url}{self.item['id']}/"

        self.symptom = self.client.post(
            "/api/symptoms/",
            {"symptom_type": "swelling", "severity": 3, "started_at": WHEN},
            format="json",
        ).data
        self.symptom_url = f"/api/symptoms/{self.symptom['id']}/"

    # ------ Tests ------
    # Logged-out visitors -> 401
    def test_login_required(self):
        self.client.force_authenticate(None)
        for url in ["/api/meals/", self.items_url, "/api/symptoms/"]:
            self.assertEqual(self.client.get(url).status_code, 401)

    # Owner can read their entries -> 200
    def test_owner_can_read(self):
        for url in [self.meal_url, self.item_url, self.symptom_url]:
            self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(len(self.client.get(self.meal_url).data["items"]), 1)

    # Owner can edit -> 200
    def test_owner_can_update(self):
        for url, change in [
            (self.meal_url, {"name": "Dinner"}),
            (self.item_url, {"portion": "1 cup"}),
            (self.symptom_url, {"severity": 4}),
        ]:
            res = self.client.patch(url, change, format="json")
            self.assertEqual(res.status_code, 200)

    # Owner can delete -> 204
    def test_owner_can_delete(self):
        for url in [self.item_url, self.meal_url, self.symptom_url]:
            self.assertEqual(self.client.delete(url).status_code, 204)

    # Another user's lists are empty
    def test_other_user_sees_no_entries(self):
        self.client.force_authenticate(self.other)
        for url in ["/api/meals/", "/api/symptoms/"]:
            self.assertEqual(self.client.get(url).data["count"], 0)

    # Another user cannot read, edit or delete -> 404
    def test_other_user_gets_404(self):
        self.client.force_authenticate(self.other)
        for url in [self.meal_url, self.item_url, self.symptom_url]:
            self.assertEqual(self.client.get(url).status_code, 404)
            res = self.client.patch(url, {}, format="json")
            self.assertEqual(res.status_code, 404)
            self.assertEqual(self.client.delete(url).status_code, 404)
        self.assertEqual(Meal.objects.count(), 1)
        self.assertEqual(Symptom.objects.count(), 1)

    # Another user cannot list or add foods on the owner's meal -> 404
    def test_other_user_cannot_add_food(self):
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.items_url).status_code, 404)
        res = self.client.post(self.items_url, {"food_name": "Egg"}, format="json")
        self.assertEqual(res.status_code, 404)

    # A user can't reach a food item on another user's meal through their own meal URL -> 404
    def test_other_user_cannot_borrow_item_id(self):
        self.client.force_authenticate(self.other)
        mine = self.client.post(
            "/api/meals/", {"name": "Mine", "eaten_at": WHEN}, format="json"
        ).data
        url = f"/api/meals/{mine['id']}/items/{self.item['id']}/"
        self.assertEqual(self.client.get(url).status_code, 404)

    # Invalid food: 400 on your own meal, but still 404 on another user's meal
    def test_invalid_food_on_another_users_meal_gets_404(self):
        res = self.client.post(self.items_url, {}, format="json")
        self.assertEqual(res.status_code, 400)
        self.client.force_authenticate(self.other)
        res = self.client.post(self.items_url, {}, format="json")
        self.assertEqual(res.status_code, 404)

    # A user can't edit or delete another user's food through their own meal -> 404
    def test_other_user_cannot_change_borrowed_item(self):
        self.client.force_authenticate(self.other)
        mine = self.client.post(
            "/api/meals/", {"name": "Mine", "eaten_at": WHEN}, format="json"
        ).data
        url = f"/api/meals/{mine['id']}/items/{self.item['id']}/"
        res = self.client.patch(url, {"food_name": "Changed"}, format="json")
        self.assertEqual(res.status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        # The owner's food is still there and unchanged
        self.client.force_authenticate(self.owner)
        res = self.client.get(self.item_url)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["food_name"], "Rice")

    # Sending someone else's user id is ignored -> 201
    def test_cannot_create_for_another_user(self):
        data = {"name": "Snack", "eaten_at": WHEN, "user": str(self.other.id)}
        res = self.client.post("/api/meals/", data, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Meal.objects.get(id=res.data["id"]).user, self.owner)

    # Bad severity, or "other" with no description -> 400
    def test_bad_symptom_is_rejected(self):
        for change in [{"severity": 6}, {"symptom_type": "other"}]:
            res = self.client.patch(self.symptom_url, change, format="json")
            self.assertEqual(res.status_code, 400)
