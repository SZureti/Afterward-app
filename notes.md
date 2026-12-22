# Backend

## Docker

`docker-compose.yml` starts three services: `db` (PostgreSQL), `redis` and
`backend` (Django on Gunicorn). `docker compose up --build` starts them all.

`name: afterward-web` keeps this project's data apart from other projects.

The backend waits until the database and Redis are healthy, then runs
migrations and starts.

## Accounts

- models.py: what a user is
- serializers.py: what data is accepted and returned
- views.py: what each request does
- urls.py: the addresses
- admin.py and tests.py
- Migrations and a test run

`ModelSerializer` vs `Serializer`:
`ModelSerializer` builds its fields from a model.
`Serializer` is for input that doesn't map to a table, like changing a password.

write_only:
The password can be set but it's never sent back.

`validate_email` and `validate`:
DRF runs `validate_<field>` for one field, then `validate` for the whole set.

`create_user`:
a plain create would store the password unhashed.

`user.set_password(password)` turns the password into a scrambled hash password and the real password is never stored.

`email__iexact=username` means that the email is equal to the username and upper/lower case is ignored (Not case sensitive)

`setdefault` only fills in a missing value.

`createsuperuser` creates an Admin account so the admin site can be used with all permissions.

JWT tokens:
The **access** token (15 minutes) goes with every
request to identify the user.

The **refresh** token (7 days) is only used to get a new access token so the user stays logged in.
`RefreshToken.for_user(user)` makes the pair.

Refresh rotation:
Every time a refresh token is used, a new one is issued and the old one stops
working. If someone steals an old one, it's already useless.

Register view:
`CreateAPIView` handles a POST that creates something. `AllowAny` lets visitors
in because they have no account yet. `authentication_classes = []` skips token
checking. `throttle_scope = "auth"` applies the 20 per minute limit.
Everything else defaults to `IsAuthenticated` from `settings.py`.

Logout view:
JWTs can't simply be deleted, so logout blacklists the refresh token. It can no
longer get new access tokens. The access token still works until it expires
(15 minutes). The view checks `user_id` so users can only cancel their own token.

Me view:
`get_object` returns `request.user`, so there is no id in the URL and users
can only read, edit or delete their own account. Deleting will also delete their
meals and symptoms (database cascade).

### Admin

The admin site (`/admin/`) lets a superuser look at data.

`UserAdmin` is changed to use email, because Django's version expects a username.

Status codes:
201 created, 204 success with no body, 400 bad data, 401 not logged in.

## Journal

Three models:

- `Meal`: belongs to a user
- `MealItem`: one food inside a meal
- `Symptom`: belongs to a user, with severity 1 to 5

There is no link between a symptom and a meal. This is the safeguard so the app never claims a food caused a symptom.

`on_delete=models.CASCADE`: deleting a meal deletes its foods. Deleting a user
deletes their whole journal.

### Encrypted notes

Notes on meals and symptoms are encrypted before they're saved and decrypted
when they're read (`shared/fields.py`). The database only holds scrambled text.

The key is `FIELD_ENCRYPTION_KEYS` in `.env`. If the key is lost, the old notes
can't be read.

`full_clean()` runs a model's validators, such as the 1 to 5 limit. A plain
`save()` doesn't run them.

### Access only to the owner's data

Every view filters by `request.user`, so another user's entry is never found and
returns 404. Foods are reached only through a meal the user owns. The owner is set by the server (`perform_create`), never taken from the request.

## Food lookup

Two outside APIs. React asks Django, and Django calls them with `requests`.

- `GET /api/foods/?q=rice`: search USDA by name (needs a key)
- `GET /api/products/<barcode>/`: look up a barcode on Open Food Facts (no key)

`services.py` calls the APIs. `views.py` checks the input and picks the status
code.

The USDA key stays in `.env` on the server. It's sent in a header, so it never
appears in a URL or in the browser.

### Redis caching

Results are saved in Redis, so the same search doesn't call the API twice:
searches for 1 day, products for 7 days and unknown barcodes for 1 hour.

### Rate limiting

`throttle_scope` limits how often one person can ask: 20 per minute for login and
register, 60 per minute for food lookup. Going over returns 429. I might add a loading bar to the frontend later.

### Status codes

400 bad input, 404 unknown barcode, 502 the outside API isn't working. Food can always be entered manually.

### Allergens

USDA's search sends no allergens. An empty list means unknown, not "none".
I might add a check allergens button to the frontend, which looks up the result's barcode on Open Food Facts.

### Faked requests in tests

Tests do not call the real USDA or Open Food Facts servers. That would need
internet and a real key, and a test could fail just because an outside
service is down. `@patch` temporarily replaces `requests.get` with a mock (a
stand-in function) that returns data the test chose. The mock also records
how it was called, so a test can check that the key went in the header and
never in the URL.

---

### HTTP Status Codes Chart

| Status Code | Description                        |
| ----------- | ---------------------------------- |
| **1××**     | **Informational**                  |
| 100         | Continue                           |
| 101         | Switching Protocols                |
| 102         | Processing                         |
| **2××**     | **Success**                        |
| 200         | Okay                               |
| 201         | Created                            |
| 202         | Accepted                           |
| 203         | Non-authoritative Information      |
| 204         | No Content                         |
| 205         | Reset Content                      |
| 206         | Partial Content                    |
| 207         | Multi-Status                       |
| 208         | Already Reported                   |
| 226         | IM Used                            |
| **3××**     | **Redirection**                    |
| 300         | Multiple Choices                   |
| 301         | Moved Permanently                  |
| 302         | Found                              |
| 303         | See Other                          |
| 304         | Not Modified                       |
| 305         | Use Proxy                          |
| 307         | Temporary Redirect                 |
| 308         | Permanent Redirect                 |
| **4××**     | **Client Error**                   |
| 400         | Bad Request                        |
| 401         | Unauthorized                       |
| 402         | Payment Required                   |
| 403         | Forbidden                          |
| 404         | Not Found                          |
| 405         | Method Not Allowed                 |
| 406         | Not Acceptable                     |
| 407         | Proxy Authentication Required      |
| 408         | Request Timeout                    |
| 409         | Conflict                           |
| 410         | Gone                               |
| 411         | Length Required                    |
| 412         | Precondition Failed                |
| 413         | Payload Too Large                  |
| 414         | Request-URI Too Long               |
| 415         | Unsupported Media Type             |
| 416         | Requested Range Not Satisfiable    |
| 417         | Expectation Failed                 |
| 418         | I’m a teapot                       |
| 421         | Misdirected Request                |
| 422         | Unprocessable Entity               |
| 423         | Locked                             |
| 424         | Failed Dependency                  |
| 426         | Upgrade Required                   |
| 428         | Precondition Required              |
| 429         | Too Many Requests                  |
| 431         | Request Header Fields Too Large    |
| 444         | Connection Closed Without Response |
| 451         | Unavailable For Legal Reasons      |
| 499         | Client Closed Request              |
| **5××**     | **Server Error**                   |
| 500         | Internal Server Error              |
| 501         | Not Implemented                    |
| 502         | Bad Gateway                        |
| 503         | Service Unavailable                |
| 504         | Gateway Timeout                    |
| 505         | HTTP Version Not Supported         |
| 506         | Variant Also Negotiates            |
| 507         | Insufficient Storage               |
| 508         | Loop Detected                      |
| 510         | Not Extended                       |
| 511         | Network Authentication Required    |
| 599         | Network Connect Timeout Error      |

---

## Frontend

React (Vite) with Tailwind for styling, axios for requests and React Router
for pages.

- `/api` requests go through Vite's proxy to Django, so the browser only talks
  to one address.
- `api.js`: adds the access token and handles expiry.
- Tokens are kept in `localStorage`.

### Login and tokens

After login or register the two tokens are saved. When the access token
expires, the server answers 401, `api.js` uses the refresh token to get new
tokens, and then repeats the request. If the refresh token no longer works, the
user goes to the login page.

Each refresh token works only once, so simultaneous refreshes share one request.

### Pages

- Visitors: `/`, `/login`, `/register`
- Logged in: `/dashboard`, `/timeline`, `/meals`, `/meals/new`, `/meals/<id>`,
  `/symptoms`, `/symptoms/new`, `/symptoms/<id>`, `/account`
- A logged-in user who opens `/login` is sent to the dashboard, and a visitor
  who opens `/dashboard` is sent to login.

### Forms

Every form retains what was typed when the server request fails, and displays the server's
error message. The button is disabled while saving.

### Dates and times

The server stores times in UTC. A `datetime-local` input shows the browser's
calendar and time picker, and only accepts local time written as
`2026-12-20T18:30`, with no time zone.

- `toLocalInput` (server to picker) shifts the date by the time zone offset so
  its UTC printout reads as local time, then keeps the first 16 characters.
- Saving (picker to server): `new Date("2026-12-20T18:30")` is read as local
  time, and `.toISOString()` converts it to UTC.
- `formatTime` shows stored times in the user's own time zone. The time uses
  `short` (12:33 PM) because seconds are unnecessary in a journal.

### Symptoms

- `SymptomForm` is one page for both creating new symptoms and editing a saved one.
  /symptoms/new has no id. /symptoms/<id> does, so it edits that symptom.
- `SymptomFields`: adds the input fields and is used by both the new and the edit symptom form.
- `EntryList` shows meals and symptoms in the same shape so the timeline can mix
  them.
- `fetchAll` collects every page of a list, because the API sends 20 at a
  time.

### Meals and foods

- A meal is saved first, then foods are added to it from its page, because a
  food belongs to a meal that already exists on the server.
- A food can come from a USDA search, an Open Food Facts barcode or be typed in manually. Typing always works, so food can still be added when a lookup
  fails or does not know the product.
- Lookup results only fill the form. Nothing is saved until the user presses the
  save button, so details can be corrected first.
- Allergens are shown as recorded by Open Food Facts or typed by the user. USDA
  never sends them. "Unknown" means nothing was recorded, not that the food is safe.

### Timeline and account

- The timeline loads meals and symptoms with two requests at once
  (`Promise.all`), mixes them and sorts them newest first. The filter buttons
  only hide entries, so they do not make another request.
- The timeline does not claim a food caused a symptom. It only shows what was
  logged and when.
- Changing the password signs out every session on the server, so the page
  clears the tokens and sends the user to the login page.
- Deleting the account requires the user to type their email first. The button
  stays disabled until it matches.

## Frontend App Flow:

- `api.js`: the only file that talks to the server. It makes the axios
  connection (every address starts with `/api`), adds the access token to each
  request, and renews it when it expires.
  - `logout`: renews the access token if it has expired, asks the server to cancel the refresh token, then clears the tokens from the browser.
  - `errorMessage`: turns a server error into a readable sentence
  - `fetchAll`: the server sends lists 20 at a time, so this keeps asking for
    pages until there are none left
- `App.jsx`: the map of the site. It says which address shows which page.
  - `Private` sends visitors to the login page
  - `Guest` sends logged-in users to the dashboard, and any unknown address goes home.
- `format.js`: Format the data for the screen.
  - `SYMPTOM_TYPES` is the dropdown list and matches the backend choices.
  - `symptomName` gives the readable name
  - `formatTime` shows a stored time in the user's own time zone
  - `toLocalInput` prepares a time for the date picker.
  - `mealEntry` and `symptomEntry` put meals and symptoms into the same
    shape (id, link, kind, title, detail, time) so one list can show both.
- `EntryList.jsx`: draws a list of entries as clickable cards.
  - `null` means still loading, and an empty list shows a message instead.
- `Symptoms.jsx`: the symptoms list page. When it opens it loads every
  symptom, converts each with `symptomEntry` and hands them to `EntryList`.
  It also adds the "Log symptom" button.
- `SymptomFields.jsx`: only the input fields for a symptom:
  - the dropdown,
  - "Describe it" box,
  - severity buttons,
  - date picker,
  - duration,
  - notes.
    - No saving. The page gives it the current values (`form`) and
      a function to call on every change (`onChange`), so the new and edit forms
      use the same fields.
- `SymptomForm.jsx`: logs a new symptom or edits a saved one.
  - `/symptoms/new` is a new symptom, and an address that ends in a symptom's id
    edits that one. It keeps the typed values in `form`, loads the saved symptom
    when editing, and saves with POST (new) or PATCH (edit). The Delete button
    only appears when editing.
- `MealFields.jsx`: only the input fields for a meal (name, eaten at, notes).
  No saving, like `SymptomFields`.
- `Meals.jsx`: the meals list page. It loads every meal, converts each with
  `mealEntry` and hands them to `EntryList`.
- `MealNew.jsx`: logs a new meal, then goes to that meal's page to add foods.
- `MealDetail.jsx`: one meal. It edits or deletes the meal, and lists, adds,
  edits and removes its foods.
- `ItemForm.jsx`: the fields for a manually logged food item (name, brand, portion, ingredients, allergens, barcode). Used for both adding and editing.
- `FoodPicker.jsx`: the search box and barcode box above the food form. It calls
  `/foods/` and `/products/<barcode>/` and fills the form with the result data.
- `Timeline.jsx`: every meal and symptom on one list, with All, Meals and
  Symptoms filters.
- `Account.jsx`: three forms: profile, password and delete account.
- `AppHeader.jsx`: the menu shown on signed-in pages, and the log out button.

## Deployment

The site runs on one EC2 server with Docker Compose. Nginx is the only service
open to the internet.

- `frontend/Dockerfile` builds the React app in one stage, then copies the
  finished files into an Nginx image in a second stage. The Node tools are not
  in the final image.
- `nginx/default.conf` (local) and `nginx/production.conf.template` (server)
  tell Nginx what to do with each address.
  - `/api/` and `/admin/` go to Django.
  - `/static/` is Django's own files, such as the admin styling.
  - `/assets/` are the built React files, which browsers can keep for a year because their names
    change when the content changes. Any other address returns `index.html`, so React Router can show the page.
- The production file redirects port 80 to HTTPS and uses the Let's Encrypt
  certificate.
  - `${DOMAIN}` is filled in from `.env` when the container starts.
- `docker-compose.yml` is for local use: code is shared with the container and
  Gunicorn reloads on changes.
- `docker-compose.prod.yml` is for the server: no shared code, no reload, three Gunicorn workers, restart after a crash or
  reboot, and only Nginx has public ports.
- The backend runs `collectstatic` at start. It copies Django's static files
  into a shared volume that Nginx reads.
- `NUM_PROXIES = 1` makes Django's rate limiting read the visitor's address from
  the header Nginx adds. Without it every visitor would look like Nginx.
- Security headers: HSTS (the browser only uses HTTPS), `nosniff`, no framing,
  and a Content Security Policy that only allows files from the site itself.
- Secrets are only in the server's `.env` file, which is not in git.
- Certbot is installed on the server with snap and saves certificates in
  `/etc/letsencrypt`, which is mounted into the Nginx container read-only.
  Certificates last 90 days. Certbot's own timer renews them. A "before" script
  stops Nginx and an "after" script starts it again, because the standalone
  method needs port 80.
- `server_tokens off` is added to `production.conf.template` to hide the Nginx version number. It's not required but it's added security so that hackers can't identify the version and search for known security flaws for that exact version
- The production file redirects `www.getafterward.xyz` to the main address, so only one address serves the site.
