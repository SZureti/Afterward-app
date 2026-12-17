# Afterward — product design

This document describes screen intent, hierarchy, behavior and states for Afterward. Scope, testable user stories and the build checklist live in [Plan/Plan.md](Plan/Plan.md), and low-fidelity PNGs in [docs/wireframes/](docs/wireframes/).

## 1. Intent

Afterward should feel like a calm, private journal that happens to make time and patterns easier to read. A meal is an observed event; a symptom is another observed event. The interface may put them next to each other, but never turns proximity into a diagnosis. Logging should take few steps on a phone and be forgiving when a food search fails or when a person cannot remember every detail.

Primary success: sign up or log in, record a meal and symptom, find both again, and correct a mistake. Secondarily: understand how often symptoms were logged and which meals were recorded in the hours before them. The dashboard says what the data shows and invites discussion with a clinician if desired; it gives no treatment recommendations.

## 2. Visual foundations

### Color and typography

The visual system is a warm-paper light theme (`--bg: #f2ece3`, `--surface: #fffdfa`, `--ink: #1b241f`) with a botanical green accent (`--accent: #1f4034`), plus dark values under `prefers-color-scheme: dark`. Define these once as CSS variables in `frontend/src/index.css` and reuse them everywhere; do not create competing inline palettes. Use Fraunces for display type and Inter for UI and data. Display type gives warmth to titles; clear sans-serif text carries forms, filters, dates and tables.

Severity colors move from cool to warm, but every value also states “1/5” through “5/5” and has a readable name. Never rely on color alone. Danger treatment is reserved for destructive actions, not to imply a medical emergency.

### Layout and interaction

The authenticated shell will use a sticky top header on desktop and a five-item bottom navigation on phones. Keep consistent page widths and comfortable spacing around lists. Put the most frequent actions, Log meal and Log symptom, early on dashboard and near the relevant list headers. On mobile, forms use one column, controls are full-width when needed, and bottom actions stay clear of safe-area navigation. At desktop width, the dashboard can use summary cards and two-column content; actual journal text stays readable without long lines.

All fields should have persistent labels, explanatory help where source data is incomplete, visible focus and descriptive error text. Motion is optional and should never communicate a health inference. Respect reduced motion and theme preference.

## 3. Navigation and screens

| Route                                         | Purpose                                                                               | Access | Wireframe                                |
| --------------------------------------------- | ------------------------------------------------------------------------------------- | ------ | ---------------------------------------- |
| `/`                                           | Intro, privacy promise, create account / sign in                                      | Public | `01-landing.png`                         |
| `/register`, `/login`                         | Account entry and validation                                                          | Guest  | `02-auth.png`                            |
| `/dashboard`                                  | First landing after login, summary, recent entries and descriptive prior-meal windows | Auth   | `03-dashboard.png`                       |
| `/timeline`                                   | Merged meals and symptoms, filters                                                    | Auth   | `04-timeline.png`                        |
| `/meals`, `/meals/new`                        | Meal list and composer                                                                | Auth   | `05-meals.png`, `06-meal-form.png`       |
| `/meals/:id`                                  | Details, edit meal, add/edit/delete food items, delete meal                           | Auth   | `07-meal-detail.png`                     |
| `/symptoms`, `/symptoms/new`, `/symptoms/:id` | Symptom list and form/edit/delete                                                     | Auth   | `08-symptoms.png`, `09-symptom-form.png` |
| `/account`                                    | Profile/password, CSV export, logout and account deletion                             | Auth   | `10-account.png`                         |
| `*` inside authenticated shell                | Unknown route / missing record                                                        | Auth   | States described below                   |

Phone references: `11-mobile-dashboard.png`, `12-mobile-meal-form.png`, `13-mobile-timeline.png`. States board: `14-states.png`. PNGs are schematic planning diagrams. When behavior differs from them, this spec wins. I'll be making changes throughout the build.

### Public landing and auth

Explain Afterward in two short blocks: record meals/symptoms, review a private timeline. CTA order: Create account then Sign in. Do not promise diagnosis or automatic identification of allergens. Auth form labels, password visibility, validation, pending state and links between login/register remain clear. After login, go to dashboard and restore only that account's data.

### Dashboard

Greeting and date, two primary logging actions, then totals for a selected period. Below: symptom frequency and average severity, recent entries, foods often logged within the preceding time window, and “meals logged before each symptom.” Explain that these are associations in a journal and do not prove cause. An empty account sees a calm setup prompt and two logging actions rather than blank stats. If aggregates fail, show retry rather than a reassuring zero.

### Timeline

Date range, symptom type and entry-kind filters precede a chronological list with clear meal/symptom markers. Each item displays time, title/type and a short secondary line, links to details, and is scoped to the signed-in user. “Symptom type” narrows symptoms while meals remain for context, so a symptom filter never hides the meal context. Empty filtered results show Reset; first-time emptiness shows Log meal / Log symptom. No connecting arrows implying causation.

### Meals and food picker

Meal list shows name, date/time and item count; new meal form asks for name, eaten-at time, optional notes and foods. Add food opens an item picker with search common foods (USDA), packaged barcode (Open Food Facts) and manual entry. Selected lookup values become editable before save; missing ingredients or allergens are shown as unknown, not “none.” If the camera is unavailable, typed barcode/manual entry remain visible. Scanner is an optional shortcut, not the default or sole path.

### Meal detail

Show the saved name/time/notes, item list with brand/source/portion where known, actions for Edit meal, Add food, Edit or Remove item, and Delete meal. Edit meal affects the parent row; editing an existing food item uses its nested endpoint. Confirm meal deletion and explain child items will go too (I'll probably use CASCADE for this function in my code). A failed save keeps the editor open with values intact; cancel leaves stored data unchanged.

### Symptoms

List entries by time with type and severity label. Form takes symptom type, custom description for Other, severity, start time, optional duration and notes. Offer neutral hints (“How did you feel afterwards?”) and never call a food a trigger. Editing preloads data; deletion confirms what will be removed. NLM suggestions, if added later, can supplement but never replace the local type/custom entry.

Severity is chosen with five radio buttons in a row, numbered 1 to 5, with the number above each circle. Label the ends Mild and Severe. No option is selected until the user picks one.

### Account

Profile name/email update, password change, CSV export and logout live in distinct sections. Put irreversible Delete account in a visually separate danger section. The confirmation requires typing the account email and explains that journal entries will be permanently removed. Export is private and should not imply automatic sharing with a provider.

## 4. Components and states

There will be a shared set of components that will be reused: `Layout`, `PageHeader`, `Button`, `TextInput`, `Select`, `Modal`, `ConfirmDialog`, `EmptyState`, `ItemPicker`, `MealFields`, `CameraScanner` and `Toast`.

Every list: initial loading, content, empty, filtered empty, error and optional load-more state. Every form: initial, invalid, saving, success and failed save preserving input. Lookup: typing, results, no match, upstream failure, source attribution and manual fallback. Camera: no device/permission denied and cancel back to typed entry. Destructive action: explicit confirmation, pending state, failure, and post-delete navigation. Unknown ID and other user's ID produce a neutral not-found screen without disclosing existence.

## 5. API and language constraints

React calls the Django API with axios. Journal resources are plural and owner-scoped; nested items belong to a parent meal. Django uses `requests` for USDA and Open Food Facts; Redis caches lookup responses. The system copies chosen external fields into the user's editable meal item. No lookup should overwrite an existing journal record without explicit user action.

Use “logged before,” “in the previous eight hours,” “often appeared in these records.” Avoid “caused,” “safe,” “allergic to,” or “diagnosed.” Source-provided allergen data is displayed as catalog information with an opportunity to verify packaging personally. Treat optional data as unknown instead of absent.

## 6. Verification

Compare at 390px, 768px and 1440px, in light and dark theme. Check keyboard navigation, text resize, long labels, empty states, date entry, timezone edge cases, slow lookup, denied camera, failed writes, account switch, delete confirmations and direct route refresh. Test using two accounts and only the owner's data in insight and export responses. Confirm layout against wireframes while preserving working interaction patterns.
