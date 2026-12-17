"""Food lookup tests. The outside APIs are faked, so no real requests are made."""

from unittest.mock import patch

import requests
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from accounts.models import User

GET = "foods.services.requests.get"
SEARCH_URL = "/api/foods/?q=rice"
PRODUCT_URL = "/api/products/0123456789012/"


@override_settings(USDA_API_KEY="test-key")
class FoodLookupTests(APITestCase):
    def setUp(self):
        cache.clear()
        user = User.objects.create_user("test@example.com", "made-up-pass-123")
        self.client.force_authenticate(user)

    # Make the fake request answer with this data
    def fake(self, mock_get, data, status=200):
        mock_get.return_value.status_code = status
        mock_get.return_value.json.return_value = data

    # ------ Tests ------
    # Logged-out visitors -> 401
    def test_login_required(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(SEARCH_URL).status_code, 401)
        self.assertEqual(self.client.get(PRODUCT_URL).status_code, 401)

    # Search -> 200, and the key is never in the URL or the response
    @patch(GET)
    def test_search_hides_key(self, mock_get):
        self.fake(mock_get, {"foods": [{"fdcId": 1, "description": "RICE"}]})
        res = self.client.get(SEARCH_URL)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["results"][0]["food_name"], "RICE")
        self.assertNotIn("test-key", mock_get.call_args.args[0])
        self.assertNotIn("test-key", str(res.data))
        self.assertEqual(mock_get.call_args.kwargs["headers"]["X-Api-Key"], "test-key")

    # Product with milk -> 200, and milk is listed as an allergen
    @patch(GET)
    def test_barcode_lists_milk(self, mock_get):
        self.fake(
            mock_get,
            {
                "product": {
                    "product_name": "Yogurt",
                    "ingredients_text": "Milk, live cultures",
                    "allergens_tags": ["en:milk"],
                }
            },
        )
        res = self.client.get(PRODUCT_URL)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["food_name"], "Yogurt")
        self.assertEqual(res.data["allergens"], ["milk"])

    # A repeated search comes from the cache, so USDA is called once
    @patch(GET)
    def test_search_is_cached(self, mock_get):
        self.fake(mock_get, {"foods": []})
        self.client.get(SEARCH_URL)
        self.client.get(SEARCH_URL)
        self.assertEqual(mock_get.call_count, 1)

    # Search too short -> 400
    def test_short_search_is_rejected(self):
        self.assertEqual(self.client.get("/api/foods/?q=a").status_code, 400)

    # Outside service is down -> 502
    @patch(GET, side_effect=requests.ConnectionError)
    def test_service_down(self, mock_get):
        self.assertEqual(self.client.get(SEARCH_URL).status_code, 502)
        self.assertEqual(self.client.get(PRODUCT_URL).status_code, 502)

    # Known barcode -> 200
    @patch(GET)
    def test_barcode_found(self, mock_get):
        self.fake(
            mock_get,
            {"product": {"product_name": "Oat bar", "allergens_tags": ["en:oats"]}},
        )
        res = self.client.get(PRODUCT_URL)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["allergens"], ["oats"])

    # Unknown barcode -> 404, and the miss is cached too
    @patch(GET)
    def test_barcode_not_found(self, mock_get):
        self.fake(mock_get, {"status": 0}, status=404)
        self.assertEqual(self.client.get(PRODUCT_URL).status_code, 404)
        self.assertEqual(self.client.get(PRODUCT_URL).status_code, 404)
        self.assertEqual(mock_get.call_count, 1)

    # Barcode with letters -> 400
    def test_bad_barcode_is_rejected(self):
        self.assertEqual(self.client.get("/api/products/abc/").status_code, 400)
