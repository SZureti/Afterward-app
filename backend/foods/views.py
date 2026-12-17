"""Food lookup endpoints. React calls these, and Django calls the outside APIs."""

from rest_framework.response import Response
from rest_framework.views import APIView

from .services import LookupFailed, look_up_barcode, search_usda

UNAVAILABLE = {"detail": "Food lookup is unavailable. You can enter it by hand."}


class FoodSearchView(APIView):
    """GET /api/foods/?q=rice"""

    throttle_scope = "food_lookup"

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not 2 <= len(query) <= 100:
            return Response({"q": ["Type 2 to 100 characters."]}, status=400)
        try:
            results = search_usda(query)
        except LookupFailed:
            return Response(UNAVAILABLE, status=502)
        return Response({"results": results})


class ProductView(APIView):
    """GET /api/products/<barcode>/"""

    throttle_scope = "food_lookup"

    def get(self, request, barcode):
        if not barcode.isdigit() or not 8 <= len(barcode) <= 14:
            return Response({"barcode": ["Type 8 to 14 digits."]}, status=400)
        try:
            product = look_up_barcode(barcode)
        except LookupFailed:
            return Response(UNAVAILABLE, status=502)
        if product is None:
            return Response({"detail": "No product has that barcode."}, status=404)
        return Response(product)
