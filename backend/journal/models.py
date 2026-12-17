"""Meals, the foods inside them, and symptoms."""

import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from shared.fields import EncryptedTextField


# ------ Meals ------
class Meal(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Deleting a user deletes their meals
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="meals"
    )
    name = models.CharField(max_length=120)
    eaten_at = models.DateTimeField(db_index=True)
    notes = EncryptedTextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        # Newest first
        ordering = ["-eaten_at"]

    def __str__(self):
        return self.name


# ------ Foods inside a meal ------
class MealItem(models.Model):
    class Source(models.TextChoices):
        USDA = "usda", "USDA"
        OFF = "off", "Open Food Facts"
        MANUAL = "manual", "Manual"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Deleting a meal deletes its foods
    meal = models.ForeignKey(Meal, on_delete=models.CASCADE, related_name="items")
    food_name = models.CharField(max_length=200)
    brand = models.CharField(max_length=120, blank=True)
    source = models.CharField(
        max_length=8, choices=Source.choices, default=Source.MANUAL
    )
    source_id = models.CharField(max_length=64, blank=True)
    barcode = models.CharField(max_length=32, blank=True, null=True)
    portion = models.CharField(max_length=60, blank=True)
    ingredients = models.TextField(blank=True)
    allergens = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return self.food_name


# ------ Symptoms (no link to meals, on purpose) ------
class Symptom(models.Model):
    class Type(models.TextChoices):
        BLOATING = "bloating", "Bloating"
        SWELLING = "swelling", "Swelling (face, hands or feet)"
        STOMACH_PAIN = "stomach_pain", "Stomach pain"
        NAUSEA = "nausea", "Nausea"
        DIARRHEA = "diarrhea", "Diarrhea"
        CONSTIPATION = "constipation", "Constipation"
        HEARTBURN = "heartburn", "Heartburn"
        HEADACHE = "headache", "Headache"
        FATIGUE = "fatigue", "Fatigue"
        SKIN = "skin", "Skin reaction"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="symptoms"
    )
    symptom_type = models.CharField(max_length=16, choices=Type.choices)
    # Used when the type is "other"
    custom_type = models.CharField(max_length=60, blank=True)
    # 1 (mild) to 5 (severe)
    severity = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    started_at = models.DateTimeField(db_index=True)
    duration_minutes = models.PositiveIntegerField(blank=True, null=True)
    notes = EncryptedTextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-started_at"]

    def __str__(self):
        return f"{self.get_symptom_type_display()} ({self.severity})"
