"""API Calls to USDA and Open Food Facts, with results cached in Redis."""

from urllib.parse import quote

import requests
from django.conf import settings
from django.core.cache import cache

TIMEOUT_SECONDS = 9
# Open Food Facts asks apps to identify themselves
USER_AGENT = "Afterward/1.0"


class LookupFailed(Exception):
    """The outside service couldn't be reached or sent something unexpected."""


def get_json(url, **kwargs):
    """Return the JSON from a GET request, or None for "not found"."""
    try:
        res = requests.get(url, timeout=TIMEOUT_SECONDS, **kwargs)
        if res.status_code == 404:
            return None
        res.raise_for_status()
        return res.json()
    except (requests.RequestException, ValueError) as error:
        raise LookupFailed from error


# ------ USDA: search by name ------
def search_usda(query):
    key = f"usda:{quote(query.lower())}"
    results = cache.get(key)
    if results is None:
        data = get_json(
            f"{settings.USDA_API_URL}/foods/search",
            params={"query": query, "pageSize": 10},
            # The key goes in a header so it never shows up in a URL
            headers={"X-Api-Key": settings.USDA_API_KEY},
        )
        if data is None:
            raise LookupFailed
        results = [from_usda(food) for food in data.get("foods", [])]
        cache.set(key, results, settings.FOOD_SEARCH_CACHE_SECONDS)
    return results


def from_usda(food):
    """Rename USDA's fields to match MealItem, cut to its length limits."""
    size = food.get("servingSize")
    unit = food.get("servingSizeUnit") or ""
    return {
        "food_name": (food.get("description") or "")[:200],
        "brand": (food.get("brandName") or food.get("brandOwner") or "")[:120],
        "source": "usda",
        "source_id": str(food.get("fdcId", ""))[:64],
        "barcode": (food.get("gtinUpc") or "")[:32] or None,
        "portion": f"{size} {unit}".strip()[:60] if size else "",
        "ingredients": food.get("ingredients") or "",
        # USDA doesn't list allergens
        "allergens": [],
    }


# ------ Open Food Facts: look up a barcode ------
def look_up_barcode(barcode):
    """Return the product, or None if Open Food Facts doesn't know it."""
    key = f"off:{barcode}"
    product = cache.get(key)
    if product is None:
        data = get_json(
            f"{settings.OPEN_FOOD_FACTS_URL}/api/v2/product/{barcode}.json",
            params={
                "fields": "product_name,brands,ingredients_text,"
                "allergens_tags,serving_size"
            },
            headers={"User-Agent": USER_AGENT},
        )
        if not data or not data.get("product"):
            # Remember the miss for a shorter time. False means "not found"
            cache.set(key, False, settings.PRODUCT_MISS_CACHE_SECONDS)
            return None
        product = from_open_food_facts(barcode, data["product"])
        cache.set(key, product, settings.PRODUCT_CACHE_SECONDS)
    return product or None


def from_open_food_facts(barcode, product):
    return {
        "food_name": (product.get("product_name") or "")[:200],
        "brand": (product.get("brands") or "")[:120],
        "source": "off",
        "source_id": barcode,
        "barcode": barcode,
        "portion": (product.get("serving_size") or "")[:60],
        "ingredients": (product.get("ingredients_text") or ""),
        # "en:milk" becomes "milk"
        "allergens": [
            tag.split(":")[-1] for tag in product.get("allergens_tags") or []
        ],
    }
