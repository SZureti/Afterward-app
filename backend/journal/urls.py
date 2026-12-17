from django.urls import path

from . import views

urlpatterns = [
    path("meals/", views.MealListView.as_view(), name="meal-list"),
    path("meals/<uuid:pk>/", views.MealDetailView.as_view(), name="meal-detail"),
    path(
        "meals/<uuid:meal_id>/items/",
        views.MealItemListView.as_view(),
        name="meal-item-list",
    ),
    path(
        "meals/<uuid:meal_id>/items/<uuid:pk>/",
        views.MealItemDetailView.as_view(),
        name="meal-item-detail",
    ),
    path("symptoms/", views.SymptomListView.as_view(), name="symptom-list"),
    path(
        "symptoms/<uuid:pk>/",
        views.SymptomDetailView.as_view(),
        name="symptom-detail",
    ),
]
