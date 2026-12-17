"""Tests for meals, foods and symptoms."""

from django.core.exceptions import ValidationError
from django.db import connection
from django.test import TestCase
from django.utils import timezone

from accounts.models import User

from .models import Meal, MealItem, Symptom


class JournalModelTests(TestCase):
    # Runs before every test: One user with One meal and One food
    def setUp(self):
        self.user = User.objects.create_user("test@example.com", "made-up-pass-123")
        self.meal = Meal.objects.create(
            user=self.user, name="Lunch", eaten_at=timezone.now(), notes="private"
        )
        MealItem.objects.create(meal=self.meal, food_name="Rice")

    # Build a symptom without saving it
    def make_symptom(self, severity):
        return Symptom(
            user=self.user,
            symptom_type=Symptom.Type.SWELLING,
            severity=severity,
            started_at=timezone.now(),
        )

    # ------ Tests ------
    # Notes are unreadable in the database but readable in Django
    def test_notes_are_encrypted(self):
        with connection.cursor() as cursor:
            cursor.execute("SELECT notes FROM journal_meal")
            stored = cursor.fetchone()[0]
        self.assertNotEqual(stored, "private")
        self.meal.refresh_from_db()
        self.assertEqual(self.meal.notes, "private")

    # Deleting a meal deletes its foods
    def test_deleting_meal_deletes_items(self):
        self.meal.delete()
        self.assertEqual(MealItem.objects.count(), 0)

    # Deleting a user deletes their whole journal
    def test_deleting_user_deletes_journal(self):
        self.make_symptom(3).save()
        self.user.delete()
        self.assertEqual(Meal.objects.count(), 0)
        self.assertEqual(MealItem.objects.count(), 0)
        self.assertEqual(Symptom.objects.count(), 0)

    # Severity must be from 1 to 5
    def test_severity_must_be_1_to_5(self):
        self.make_symptom(1).full_clean()
        self.make_symptom(5).full_clean()
        for bad in (0, 6):
            with self.assertRaises(ValidationError):
                self.make_symptom(bad).full_clean()
