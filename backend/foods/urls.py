from django.urls import path

from . import views

urlpatterns = [
    path("foods/", views.FoodSearchView.as_view(), name="food-search"),
    path("products/<str:barcode>/", views.ProductView.as_view(), name="product"),
]
