"""Journal: Input and output."""

from rest_framework import serializers

from .models import Meal, MealItem, Symptom


class MealItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MealItem
        # "meal" is not listed: it comes from the URL
        fields = [
            "id",
            "food_name",
            "brand",
            "source",
            "source_id",
            "barcode",
            "portion",
            "ingredients",
            "allergens",
            "created_at",
        ]

    def validate_allergens(self, value):
        if not isinstance(value, list) or not all(isinstance(a, str) for a in value):
            raise serializers.ValidationError("Allergens must be a list of words.")
        return value


class MealSerializer(serializers.ModelSerializer):
    # Show the foods with the meal. They're added through their own URL.
    items = MealItemSerializer(many=True, read_only=True)

    class Meta:
        model = Meal
        # "user" is not listed: it's always the person logged in
        fields = [
            "id",
            "name",
            "eaten_at",
            "notes",
            "items",
            "created_at",
            "updated_at",
        ]


class SymptomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Symptom
        fields = [
            "id",
            "symptom_type",
            "custom_type",
            "severity",
            "started_at",
            "duration_minutes",
            "notes",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        # A PATCH may send only some fields, so fall back to the saved values
        symptom_type = attrs.get(
            "symptom_type", getattr(self.instance, "symptom_type", "")
        )
        custom_type = attrs.get(
            "custom_type", getattr(self.instance, "custom_type", "")
        )
        if symptom_type == Symptom.Type.OTHER and not custom_type:
            raise serializers.ValidationError({"custom_type": "Describe the symptom."})
        if symptom_type != Symptom.Type.OTHER:
            attrs["custom_type"] = ""
        return attrs
