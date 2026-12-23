"""What each journal request does. Every query is limited to the logged-in user."""

from django.shortcuts import get_object_or_404
from rest_framework import generics

from .models import Meal, MealItem, Symptom
from .serializers import MealItemSerializer, MealSerializer, SymptomSerializer


# ------ Only the user's own data ------
class OwnMeals:
    """Another user's meal isn't in this list, so asking for it returns 404."""

    serializer_class = MealSerializer

    def get_queryset(self):
        return Meal.objects.filter(user=self.request.user).prefetch_related("items")


class OwnMealItems:
    """Foods are reached only through a meal the user owns."""

    serializer_class = MealItemSerializer

    def get_meal(self):
        return get_object_or_404(
            Meal, pk=self.kwargs["meal_id"], user=self.request.user
        )

    def get_queryset(self):
        return MealItem.objects.filter(meal=self.get_meal())


class OwnSymptoms:
    serializer_class = SymptomSerializer

    def get_queryset(self):
        return Symptom.objects.filter(user=self.request.user)


# ------ Meals ------
class MealListView(OwnMeals, generics.ListCreateAPIView):
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class MealDetailView(OwnMeals, generics.RetrieveUpdateDestroyAPIView):
    pass


# ------ Foods inside a meal ------
class MealItemListView(OwnMealItems, generics.ListCreateAPIView):
    # Check the owner before the data, so another user's meal is always 404
    def create(self, request, *args, **kwargs):
        self.get_meal()
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(meal=self.get_meal())


class MealItemDetailView(OwnMealItems, generics.RetrieveUpdateDestroyAPIView):
    pass


# ------ Symptoms ------
class SymptomListView(OwnSymptoms, generics.ListCreateAPIView):
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SymptomDetailView(OwnSymptoms, generics.RetrieveUpdateDestroyAPIView):
    pass
