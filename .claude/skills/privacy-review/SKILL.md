---
name: privacy-review
description: Review Afterward code for cross-user data access, causal language about food and symptoms, and leaked secrets. Use before committing changes to views, serializers, lookups or frontend pages.
---

# Afterward privacy review

Afterward is a private food and symptom journal. Check the changed files
(`git diff`) against each rule. Report problems as `file:line`, with the rule
that is broken and a one-line fix. Do not edit files.

## Checks

1. **Ownership.** Every queryset for meals, meal items and symptoms is filtered
   by `request.user`. Meal items are reached through a meal owned by the
   current user.
2. **404 not 403.** Another user's id returns 404.
3. **Authentication.** Every view outside register, login and refresh requires
   a logged-in user.
4. **No causal claims.** Text in the UI or API never says a food caused a
   symptom. Allowed: "logged before", "appears in this time window", "worth
   reviewing". Symptom has no foreign key to Meal.
5. **Allergens are data, not a verdict.** No text calls a food "safe". Unknown
   means nothing was recorded.
6. **Manual entry works.** A food can still be saved when USDA or Open Food
   Facts fails.
7. **Secrets.** No keys or tokens in `frontend/`, and no `.env` content in code
   or docs.
8. **Destructive actions.** Deleting asks first and names what will be removed.

## Output

A list of findings, or "No problems found" plus the files checked.