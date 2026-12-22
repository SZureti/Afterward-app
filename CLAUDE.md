# Afterward — project instructions

Afterward is a private food and symptom journal. People record meals and symptom episodes, then review them together over time. The interface may show that a meal was logged before a symptom, but must not imply that the meal caused it. Afterward does not diagnose conditions or provide medical advice.

## Status

The app is built and deployed at https://getafterward.xyz. The work now is finishing, polishing and documenting it for submission. I have already written the code. Claude is used to review and check it and to improve the frontend UI design. Never make any changes without approval. `Plan/Plan.md` is the build checklist. Do not assume a file or feature exists until it is checked off there or read in the working tree.

Preserve working authentication, meal and meal-item CRUD, symptom CRUD, food lookups, the timeline, Docker Compose, and the AWS/HTTPS deployment. Prefer small, reviewable changes to a broad rewrite. The local working tree and current user instructions are authoritative. Check `git status` and report existing changes before editing; do not discard or overwrite them.

## Read first, as needed

- `Plan/Plan.md`: scope, acceptance criteria and the build checklist.
- `design.md` and `docs/wireframes/`: screen behavior. The older visual descriptions may conflict with the visual direction below. Preserve functional intent, and propose an update to `design.md` if a visual rule changes.
- `docs/afterward_schema.md`: the database schema.
- `notes.md`: plain-English explanation of every file.

Read only the files needed for the current task.

## Stack and layout

- `backend/`: Django 5.2, Django REST Framework, SimpleJWT, psycopg 3, Gunicorn. Apps: `accounts/` (auth and account), `journal/` (Meal, MealItem, Symptom), `foods/` (USDA and Open Food Facts lookups, Redis cached), `shared/` (encrypted field helper). The timeline and dashboard are built in the frontend from `/api/meals/` and `/api/symptoms/`. There is no `insights` app and no CSV export yet.
- `frontend/`: React 19, Vite, React Router, Tailwind CSS v4, axios. Lint with oxlint.
- PostgreSQL stores owned data, Redis caches lookups, Nginx serves the React build, terminates HTTPS and proxies `/api/` and `/admin/` to Gunicorn. Docker Compose runs the stack. Production is AWS EC2 with Certbot certificates (`docker-compose.prod.yml`, `nginx/production.conf.template`).

## Privacy and security rules

1. Authenticate every protected view. Scope every meal and symptom queryset to `request.user`. Resolve nested meal items through a meal owned by the current user. Another user's ID returns 404, never 403.
2. Never infer that a food caused a symptom. Say "logged before", "appears in this time window" or "worth reviewing". Allergen fields hold lookup or user-provided data, not a safety verdict. Unknown means unknown, not absent. There is no foreign key between Symptom and Meal.
3. Manual entry always works when USDA or Open Food Facts is unavailable, incomplete or does not know a barcode.
4. Never print, read into a response, edit or commit `.env`, credentials, private keys or certificates. Keep the USDA key server-side. No secret in the frontend bundle.
5. A success state follows a confirmed server response. Preserve user-entered fields after a validation or network failure. Confirm destructive actions and name what will be removed.
6. Use plural URLs, standard REST status codes and UUID primary keys.
7. Protect private notes and aggregates. Never include another user's entries in the dashboard, timeline, lookups or any export.

## Visual direction

Use the custom grainy backgrounds and the finalized angular Afterward logo. The site should feel atmospheric, intentional, calm and personal.

Assets in `frontend/src/assets/`: backgrounds `greenBackground.jpg`, `abstractGreenBackground.jpg`, `gradientBackground.jpg`, `lightBackground.jpg`, `writingBackground.jpg`; logos `logo.png`, `lightLogo.png`, `logo-large.png`. Inspect before adding or replacing any.

Use a deep green background and cream logo for prominent brand moments. Use the light grainy background around signed-in content. Keep forms, entries, dates, filters and data on legible solid or nearly solid surfaces. A large, low-contrast logo may appear as a decorative motif in selected areas, but never behind essential text or controls, and not on every screen.

Use the existing Fraunces and Inter fonts. Define reusable colors, surfaces, spacing and focus treatment in `frontend/src/index.css`. Avoid one-off color values in components. Do not stretch a background or logo out of proportion. Check composition on desktop and mobile.

## Product and accessibility rules

- Logging a meal or symptom is easy to find from the dashboard and relevant pages.
- Clear labels, keyboard navigation, visible focus, readable contrast, sensible mobile tap targets (44 px).
- Useful loading, empty, error and failed-save states. Never show a zero count when data failed to load.
- Use neutral language such as "logged before" and "appeared in your records". Never say a food caused a symptom or that an item is safe to eat.

## Claude Code configuration

- Skills: `/privacy-review` (checks the privacy rules above on changed code), `/afterward-design` (design system, responsive rules and the home page motion).
- Agents: `ownership-reviewer` (read-only cross-user access review of the backend), `qa-reviewer` (tests, build, bug hunt, responsive checks at 375/768/1024/1440 px, vulnerability checks).
- MCP: Playwright, for screenshots and page checks. No secrets in `.mcp.json`.
- Permissions: `.claude/settings.json` denies reading `.env`.

## Working agreement

Start each substantial task with a short plan naming the files expected to change, and wait for approval. Work on one screen or a small group of related components at a time.

Show the exact edits (file, location, code) for me to review and implement as needed. Edit files only when asked to "apply" the change.

Do not change backend models, API contracts, database schema, authentication behavior, deployment files or dependencies for a visual task unless a concrete need is explained and approved.

Do not run `git add`, commit, push, branch, tag, merge, open pull requests or deploy. I handle Git and deployment myself. Report files changed, verification performed and a suggested commit message.

After each phase, report:

1. What changed and why.
2. Which files changed.
3. How it was verified, including mobile and desktop widths. Separate code written from behavior actually tested.
4. Remaining risks or work to review.

## Useful commands

From the project root: `docker compose up -d --build` and `docker compose run --rm backend python manage.py test`. From `frontend/`: `npm run build` and `npx oxlint src`. On the server: `docker compose -f docker-compose.prod.yml up -d --build`.
