# Afterward

## Product and plan

The plan is to build a private food and symptom journal with a dependable logging flow. Users should be able to observe what they recorded before symptoms, correct their records and bring a history to a clinician. **The app does not diagnose allergies or prove that a food caused a symptom.**

## Eight planning questions

| Question                       | Afterward                                                                                                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| What problem does it solve?    | When symptoms occur after eating, remembering exactly what was eaten, when and how the person felt can be difficult. The journal preserves a time-stamped personal record.                                                                                   |
| Who uses it?                   | An anonymous visitor may see a public introduction and auth pages. An authenticated person manages only their own journal. No provider accounts or shared care team in this release.                                                                         |
| What are their main goals?     | Log a meal quickly; log a symptom; review them in time order; correct previous entries; inspect descriptive counts and prior logged meals; export or delete their data.                                                                                      |
| What information do they need? | Meal time/name/items, food source and optional ingredient/allergen information, symptom time/type/severity/duration, date filters, clear lookup provenance, privacy and failure feedback.                                                                    |
| What actions can they perform? | Register, login, logout, update profile/password, full CRUD on meals, nested meal items and symptoms; search USDA foods; look up Open Food Facts products; review timeline/dashboard; export CSV (deferred); delete account.                                 |
| What screens are required?     | Public landing, login/register, dashboard, timeline, meals/list/detail/edit/new, food picker and product lookup, symptoms/list/new/edit, account and not found. States: empty, pending, validation, lookup failure, denied camera and deletion confirmation. |
| What data must be stored?      | Custom Django user (email login, UUID id); PostgreSQL Meal, MealItem and Symptom rows; timestamps, notes and lookup snapshots. Redis holds short-lived external-API responses, not the authoritative journal.                                                |
| What permissions exist?        | Every journal record is private to its owner. Backend enforces ownership on collections, details, nested items, insights and CSV. External API keys stay on the server.                                                                                      |

## Permission matrix

| Resource                        | Read                                    | Create / update / delete                                                                      |
| ------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Public landing and auth screens | Anyone                                  | Account registration through validated endpoint.                                              |
| Own profile                     | Signed-in owner                         | Owner may edit; deletion requires explicit confirmation.                                      |
| Meals                           | Signed-in owner                         | Signed-in owner; no cross-user ID access.                                                     |
| Meal items                      | Owner of parent meal                    | Owner of parent meal; deleting a meal removes its items.                                      |
| Symptoms                        | Signed-in owner                         | Signed-in owner.                                                                              |
| Timeline, dashboard, CSV        | Only signed-in owner                    | Derived from the same owner's records; CSV is an export action, not a shared link.            |
| USDA/Open Food Facts            | Signed-in user through Django endpoints | The user may copy selected data into an editable item; third-party records are never changed. |
| USDA API key                    | Server process only                     | Configured in ignored environment variables; never returned or bundled to the browser.        |

## Scope and cut line

**Core user promise:** create an account, record a meal with manually entered food, record a symptom, and find both in a private timeline. Corrections must be possible. These interactions stay usable when an external API is down.

**Project submission requires:** full frontend CRUD for at least two non-user resources (this design has three: meals, meal items, symptoms), all required stack components (Docker Compose, PostgreSQL, Redis, Nginx, Gunicorn, React, Vite, Tailwind, axios, Django, DRF, psycopg 3, requests), two external APIs with at least one called from Django with the key hidden, Redis caching, user auth with profile update, REST conventions, project-level Claude Code configuration (skill, agent, MCP server, permissions), AWS deployment and HTTPS with DEBUG=False.

**External APIs:** USDA FoodData Central (food search) and Open Food Facts (barcode lookup). Both are called from Django with requests. A symptom-suggestion API such as NLM is a possible later enhancement and not part of the first submission.

**Out for first submission:** diagnoses, alerts claiming allergens are safe or dangerous, provider dashboards, shared records, medication advice and automated causal conclusions. Camera scanning and CSV export are optional extras and must never be required for manual logging.

## Product rules

1. Meal items preserve a snapshot of lookup details so a future external catalog change does not rewrite the user's history. Users can correct that snapshot.
2. A symptom is a separate record. It has no causal foreign key to a meal. A “meals logged before” view reports time order only.
3. Keep the recorded local time understandable in the UI and store timestamps consistently through the backend; test around date boundaries.
4. Symptom severity is an integer from 1 to 5 and is labeled with text as well as color. Duration can be unknown.
5. Manual foods and custom symptom description remain available even when lookup search has no result.
6. A successful save, edit or delete appears only after server confirmation. Failed writes preserve input and explain how to retry.
7. Protect private data on logout and account switch; previous account entries never flash on the next account's screen.
8. Deleting an account explains that meals, items and symptoms will also be removed. The confirmation is separate from ordinary logout.

## Primary user journeys

### 1. First-time user builds a record

1. Open the public landing and select Create account.
2. Register with required information and reach a private dashboard with a useful empty state.
3. Start Log a meal. Set name and when it was eaten; add at least one item manually, or use USDA search/product barcode lookup to prefill editable fields; optionally write notes.
4. Save and see the meal in detail and on the timeline.
5. Later log a symptom with type/custom description, start time, severity 1–5, optional duration and notes.
6. Open timeline; see both records by date/time and view details. Dashboard summarizes only what the user has logged.

**Recoveries:** duplicate email and invalid form show field errors; lookup failure offers manual entry; failed save keeps the draft; empty timeline offers the two logging actions. Nothing suggests a diagnosis or direct causal link.

### 2. Returning user logs another meal and symptom

1. Login with existing credentials and reach own dashboard.
2. See recent entries, log a new meal and food item, then log a symptom later.
3. Filter the timeline to the relevant date/type, open each entry and inspect the dashboard's “meals logged before” window.
4. Refresh and confirm both records persist. Logout and confirm protected routes no longer expose the journal.

**Recoveries:** bad credentials and expired session explain next steps; refresh restores only the current owner; failed lookup does not block manual input.

### 3. Correct a previously manual meal

1. From Meals or Timeline, open the manually entered meal.
2. Edit name, date/time or notes. Open its item and correct the food name, portion or allergen text; optionally add or remove a food.
3. Save and inspect the updated detail and timeline, then refresh.

**Recoveries:** Cancel changes nothing; invalid values identify the field; a failed request leaves the old server record and editable draft. Another user cannot open or mutate the meal or its nested items by ID.

### 4. Delete an account

1. Open Account, read the data-loss explanation, select Delete account.
2. Type the required confirmation and confirm, or cancel and keep everything.
3. On success, return to a public route signed out. Attempting to log in with old credentials fails.

**Recoveries:** wrong confirmation cannot submit; failed deletion keeps session/data intact and reports the error; another account remains unaffected.

## User stories and acceptance criteria

### 01: Registration and private session

As a new user, I want an account so that only I can access my journal.

- [x] Valid registration starts a session; invalid or duplicate input gives a clear error.
- [x] A signed-out visitor cannot open protected screens or read protected API data.
- [x] Logout clears private UI state; a different account does not briefly display the previous person's journal.

### 02: Meal CRUD

As a user, I want to create and correct meals so that my record stays accurate.

- [x] Create, read, edit and delete are possible in React and persist after refresh.
- [x] Name and eaten-at time are required; optional notes work and are not returned to another account.
- [x] Delete names the meal, offers Cancel, and removes only its own meal and child items after server success.

### 03: Meal item CRUD and lookups

As a user, I want to manage each food in a meal, whether entered manually or found by search.

- [x] A meal item can be added, displayed, edited and deleted through React; name, brand, portion and allergens are readable. Ingredients are editable but not displayed on the meal page. Source and barcode are stored but not displayed.
- [x] USDA and Open Food Facts suggestions prefill editable fields; manual entry succeeds without a lookup.
- [x] Items cannot be attached to or accessed through another user's parent meal, even with a forged direct API request.

### 04: Symptom CRUD

As a user, I want to document symptoms without making a medical claim.

- [x] Type, time and severity 1–5 are validated; custom description is required when type is Other; duration and notes are optional.
- [x] Create, read, edit and delete work through React and survive refresh.
- [x] Failed save preserves the draft; another user's ID is inaccessible.

### 05: Combined timeline

As a user, I want my meals and symptoms together in time order so I can reconstruct a day.

- [x] Both kinds display with distinct labels and working detail links; ordering handles same-day and date-boundary entries.
- [x] Kind filters (All, Meals, Symptoms) apply predictably. Date and symptom-type filters are deferred.
- [x] The API returns only the current user's data; a refresh or direct route visit preserves access rules.

### 06: Descriptive dashboard

As a user, I want counts and recent history so I can decide what is worth reviewing.

- [x] Totals and recent entries match the owner's records. Time windows and symptom frequency are deferred.
- [x] Empty and error states do not invent insights or hide a failed request.

### 07: External food services

As a user, I want food lookup to save typing while keeping control of my entries.

- [x] USDA is called server-side using requests with the key outside the client; Open Food Facts barcode lookup also goes through Django.
- [x] Valid results, no result, upstream error and Redis cache hit are distinguishable in tests; the lookup never blocks manual logging.
- [x] Ingredient/allergen data is attributed to the external source and can be corrected before saving.

### 08: Account control

As a user, I want to update or remove my information so I control my journal.

- [x] Profile update, password change, and account deletion work only for the signed-in owner.
- [x] Deletion confirmation names permanent loss of meals, items and symptoms; Cancel leaves records intact.
- [x] After confirmed deletion, the account cannot log in and all owned journal rows are gone.

### 09: Deployment and delivery

As an evaluator, I want a live secure app and documented configuration so I can verify the project.

- [x] Docker Compose runs frontend, Django/Gunicorn, PostgreSQL, Redis and Nginx; AWS site uses a valid HTTPS certificate with DEBUG=False.
- [x] Public repository contains .env.example but no credentials; custom Claude skill, agent, MCP server and permissions are present.
- [x] At least two external APIs, authentication, three frontend CRUD resources and REST status/URL behavior are verifiable on the live URL.

## Build checklist

I'll update as I build.

### Setup

- [x] Plan the app: scope, screens, wireframes and database diagram
- [x] Set up the project folder, secrets file and .gitignore
- [x] Set up the Django project and its settings
- [x] Connect the URLs and make the first git commit

### Backend API

- [x] Authentication
  - [x] Users can register
  - [x] Users can log in
  - [x] Users can log out
  - [x] Users can stay logged in (JWT access and refresh tokens)
  - [x] Add private notes encryption and the "only your own data" rule
- [x] Meals, the foods inside them, and symptoms (CRUD)
  - [x] Users can see the appropriate data
  - [x] Users can create data
  - [x] Users can edit the appropriate data
  - [x] Users can delete the appropriate data
  - [x] Enforce authentication and authorization (another user's ID returns 404)
- [x] Food lookup from USDA and Open Food Facts
  - [x] Both third-party APIs are successfully integrated
- [x] Redis caching
- [x] Rate limiting (throttling)
- [x] Timeline and dashboard (built in the React app from the meals and symptoms endpoints)
- [x] Test every endpoint with Postman
- [x] Unit tests with DRF tests (including that one user can't see another's data)

### Infrastructure

- [x] Run everything with Docker Compose: Gunicorn, Django, PostgreSQL, Redis and Nginx
- [x] Environment variables are secured and not exposed (.env ignored, no secrets in the frontend)

### Frontend

- [x] Integrate the React frontend with the API
- [x] Sign up, log in, log out, stay logged in
- [x] Meals, symptoms, timeline, dashboard and account pages
- [ ] Continuous integration pipeline (runs the tests automatically)

### Claude Code

- [x] Skill, agent, MCP server and permissions

### Deployment

- [x] Get an AWS EC2 instance
- [x] Deploy the app with Docker Compose
- [x] Domain name (Route 53, or DuckDNS for free)
- [x] SSL certificate from Certbot (HTTPS), with DEBUG=False
- [x] Test extensively on the live site
- [ ] Continuous delivery pipeline (deploys automatically)

### Finish

- [ ] Final check against the assessment requirements
- [ ] Make the recording
- [ ] Add recording feedback to the final product

### Deferred Stretch (not in this submission)

- CSV export and an insights API (timeline and dashboard are built in the frontend)
- Camera barcode scanning (typed barcode and manual entry work)
- Timeline date and symptom-type filters, and a "meals logged before" dashboard window
- Cypress end-to-end tests, a CI pipeline and a CD pipeline
