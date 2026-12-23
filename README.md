# Afterward

![Brand Board](docs/afterward-home.png)

Afterward is a private food and symptom journal. Users can record what they ate and how they felt, then look back at their own history in one timeline.

It helps people become more self-aware of which foods align with their bodies by keeping a record of what happened Afterward.

_Afterward is not a diagnostic tool. It does not say that a food caused a symptom. It only shows what was logged and when._

**Live site:** https://getafterward.xyz

I wrote the code. Claude Code is used to review and check it and to improve the frontend UI design (see [Claude Code setup](#claude-code-setup)).

## Features

- Register, log in, log out, update profile details and password, and delete the account
- Create, view, edit and delete meals, the foods inside each meal, and symptoms (three CRUD resources)
- Search foods with USDA FoodData Central
- Look up packaged foods by barcode with Open Food Facts
- Manual entry always works, even when a lookup fails
- Dashboard with counts and recent entries, and a combined timeline of meals and symptoms (filter by All, Meals or Symptoms)
- Private notes are encrypted in the database
- Each user can only see their own records. Another user's ID returns 404

Not built in this version (see the [build checklist](Plan/Plan.md)): CSV export, camera barcode scanning, timeline date and symptom-type filters, a "meals logged before" dashboard window, Cypress tests, and CI/CD pipelines.

## Tech Stack

| Area           | Tools                                                             |
| -------------- | ----------------------------------------------------------------- |
| Frontend       | React 19, Vite, Tailwind CSS 4, React Router, Axios               |
| Backend        | Django 5.2, Django REST Framework, SimpleJWT, psycopg 3, requests |
| Data           | PostgreSQL 17, Redis 7                                            |
| Infrastructure | Docker Compose, Nginx, Gunicorn, AWS EC2, Certbot, Cloudflare DNS |

## External APIs

Both APIs are called from Django with `requests`, never from the browser, so no key reaches the frontend. Responses are cached in Redis.

| API                                                                          | What it does in Afterward                                                                                          | Endpoint in this app           | Cache                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------ | ----------------------- |
| [USDA FoodData Central](https://fdc.nal.usda.gov/api-guide)                  | Searches foods by name. The result prefills an editable food form (name, brand, portion, ingredients)              | `GET /api/foods/?q=...`        | 24 hours                |
| [Open Food Facts](https://openfoodfacts.github.io/openfoodfacts-server/api/) | Looks up a packaged food by barcode. Returns name, brand, ingredients and the allergens listed by the product page | `GET /api/products/<barcode>/` | 7 days (misses: 1 hour) |

Lookup results are copied into the meal item as a snapshot that the user can correct. If an API is down, the app shows a message and manual entry still works. Allergen data comes from Open Food Facts and may be incomplete, so the app labels it as listed by the source and never calls a food safe or unsafe.

A free USDA key is available at https://fdc.nal.usda.gov/api-key-signup. Open Food Facts needs no key.

## Run it locally with Docker Compose

Requires Docker Desktop.

1. Clone the repo and enter it:

   ```bash
   git clone https://github.com/SZureti/Afterward-app.git
   cd Afterward-app
   ```

2. Create the environment file:

   ```bash
   cp .env.example .env
   ```

   Open `.env` and fill in every empty value. The comments at the top of the file show how to generate `SECRET_KEY` and `FIELD_ENCRYPTION_KEYS`. Use the same password in `POSTGRES_PASSWORD` and in `DATABASE_URL` (replace `CHANGE_ME`). Add a free `USDA_API_KEY`.

3. Build and start everything:

   ```bash
   docker compose up --build
   ```

   This starts PostgreSQL, Redis, Django behind Gunicorn, and Nginx serving the React build. Migrations and static files run automatically.

4. Open http://localhost and create an account.

Stop with `Ctrl+C`, or run `docker compose down` (add `-v` to also delete the database).

### Frontend development server (optional)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to the backend on port 8000, so the Compose stack must be running.

### Tests

```bash
docker compose run --rm backend python manage.py test
```

37 tests cover authentication, CRUD, ownership (one user cannot read or change another user's records), the food lookups with the external APIs mocked, and Redis caching.

## Environment variables

`.env.example` lists every variable with no real values. The real `.env` is ignored by git.

| Variable                                                                                                                            | Purpose                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `SECRET_KEY`                                                                                                                        | Django secret key                                                  |
| `DEBUG`                                                                                                                             | `False` in production                                              |
| `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`                                                                     | Hosts and origins Django accepts                                   |
| `SECURE_SSL_REDIRECT`, `SECURE_HSTS_SECONDS`                                                                                        | HTTPS settings (turned on in production)                           |
| `FIELD_ENCRYPTION_KEYS`                                                                                                             | Keys that encrypt private notes in the database                    |
| `LOG_LEVEL`                                                                                                                         | Logging level                                                      |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`                                                                 | PostgreSQL settings                                                |
| `REDIS_URL`                                                                                                                         | Redis connection                                                   |
| `USDA_API_KEY`                                                                                                                      | USDA FoodData Central key (server only)                            |
| `OPEN_FOOD_FACTS_URL`                                                                                                               | Open Food Facts base URL                                           |
| `USDA_API_URL`, `FOOD_LOOKUP_RATE`, `AUTH_RATE`, `FOOD_SEARCH_CACHE_SECONDS`, `PRODUCT_CACHE_SECONDS`, `PRODUCT_MISS_CACHE_SECONDS` | Optional. API URL, rate limits and cache times, with safe defaults |
| `DOMAIN`, `CERTBOT_EMAIL`                                                                                                           | Production domain and the email for the Certbot HTTPS certificate  |

## API overview

All routes are under `/api/`. Everything except register, login and refresh needs a JWT access token.

| Resource   | Routes                                                                       |
| ---------- | ---------------------------------------------------------------------------- |
| Auth       | `POST auth/register/`, `auth/login/`, `auth/refresh/`, `auth/logout/`        |
| Profile    | `GET/PATCH/DELETE users/me/`, `POST users/me/password/`                      |
| Meals      | `GET/POST meals/`, `GET/PATCH/DELETE meals/<id>/`                            |
| Meal items | `GET/POST meals/<id>/items/`, `GET/PATCH/DELETE meals/<id>/items/<item_id>/` |
| Symptoms   | `GET/POST symptoms/`, `GET/PATCH/DELETE symptoms/<id>/`                      |
| Lookups    | `GET foods/?q=`, `GET products/<barcode>/`                                   |

The database design is in [docs/afterward_schema.md](docs/afterward_schema.md). Wireframes are in `docs/wireframes`.

## Privacy and security

- Every meal, food and symptom query is limited to the signed-in user. Another user's ID returns 404.
- Private notes are encrypted at rest.
- API keys and secrets live in `.env` on the server. They are never committed or sent to the browser.
- Lookups and login are rate limited.
- Access tokens last 15 minutes and refresh tokens 7 days. After logout, an access token that was already issued stays valid until it expires (up to 15 minutes).
- Deleting an account removes the user's meals, foods and symptoms.

## Deployment

The live site runs on an AWS EC2 instance with `docker-compose.prod.yml`, Nginx, a Certbot HTTPS certificate and `DEBUG=False`. DNS is managed in Cloudflare. To update the server after merging to `main`:

```bash
cd ~/Afterward-app
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

## Claude Code setup

Project-level Claude Code configuration is committed so it can be reviewed:

| Item         | File                                       | Purpose                                                                                                  |
| ------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Instructions | `CLAUDE.md`                                | Project rules: no changes without approval, no git actions, no secrets, privacy rules for health data    |
| Skill        | `.claude/skills/privacy-review/SKILL.md`   | `/privacy-review` checks changes against the app's privacy rules (ownership, no causal claims, deletes)  |
| Skill        | `.claude/skills/afterward-design/SKILL.md` | `/afterward-design` guides frontend design in the brand style                                            |
| Agent        | `.claude/agents/ownership-reviewer.md`     | Read-only agent that looks for ways one user could reach another user's data                             |
| Agent        | `.claude/agents/qa-reviewer.md`            | Runs tests, audits and browser checks and reports bugs, layout and security issues without editing files |
| MCP server   | `.mcp.json`                                | Playwright, used to check pages in a real browser at phone, tablet and desktop widths                    |
| Permissions  | `.claude/settings.json`                    | Blocks Claude Code from reading `.env`                                                                   |

Run `claude` in the project folder to use them.

## Project planning

- [Plan and build checklist](Plan/Plan.md): scope, user stories and acceptance criteria
- [notes.md](notes.md): development notes
