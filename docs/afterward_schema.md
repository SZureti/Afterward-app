# Schema: afterward
Database: pgsql
Tables: 6
Columns are NOT NULL unless marked nullable.

## accounts_user
id: uuid PK
email: varchar(254) unique -- not null
password: varchar(128) -- not null (stores a hash, never the password)
first_name: varchar(150) -- not null
last_name: varchar(150) -- not null
is_active: boolean -- not null
is_staff: boolean -- not null
is_superuser: boolean -- not null
last_login: timestamptz nullable -- nullable
date_joined: timestamptz -- not null

## journal_meal
id: uuid PK
user_id: uuid FK indexed -- not null, foreign key to accounts_user.id
eaten_at: timestamptz indexed -- not null
name: varchar(120) -- not null
notes: text -- not null (encrypted by the app, so the database only holds ciphertext
created_at: timestamptz -- not null
updated_at: timestamptz -- not null

## foods_allergentag
slug: varchar(64) PK
name: varchar(80) -- not null
category: varchar(16) -- not null
parent_id: varchar(64) FK nullable -- nullable, foreign key to foods_allergentag.slug (a self-reference)
off_tags: jsonb -- not null
is_major_allergen: boolean -- not null

## journal_mealitem
id: uuid PK
meal_id: uuid FK -- not null, foreign key to journal_meal.id
food_name: varchar(200) -- not null
brand: varchar(120) -- not null
source: varchar(8) -- usda, off, manual
source_id: varchar(64) -- not null
barcode: varchar(32) nullable -- nullable
ingredients: text
allergens: jsonb
portion: varchar(60) -- not null
created_at: timestamptz -- not null

## journal_symptom
id: uuid PK
user_id: uuid FK indexed -- not null, foreign key to accounts_user.id
started_at: timestamptz indexed -- not null
symptom_type: varchar(16) -- not null
custom_type: varchar(60) -- not null
severity: smallint -- not null (the app enforces 1 to 5)
duration_minutes: int nullable -- nullable
notes: text -- not null (encrypted)
created_at: timestamptz -- not null
updated_at: timestamptz -- not null

## foods_ingredientsynonym
id: uuid PK
term: varchar(120) -- not null, indexed
tag_id: varchar(64) FK -- not null, foreign key to foods_allergentag.slug
is_ambiguous: boolean -- not null
note: varchar(200) -- not null
added_by_id: uuid FK nullable -- nullable, foreign key to accounts_user.id
created_at: timestamptz -- not null

## Relationships
foods_allergentag.parent_id → foods_allergentag.slug (many-to-one)
foods_ingredientsynonym.added_by_id → accounts_user.id (many-to-one)
journal_mealitem.meal_id → journal_meal.id (many-to-one)
accounts_user.id → journal_symptom.user_id (one-to-many)
accounts_user.id → journal_meal.user_id (one-to-many)
foods_allergentag.slug → foods_ingredientsynonym.tag_id (one-to-many)

## Notes
"Afterward"

---
If you suggest changes to this schema, ALSO return them as a DrawSQL patch: one fenced ```json code block, so I can apply them to my diagram. If you are only answering a question, skip the patch.

Patch rules:
- One JSON object with "strategy": "merge"; combine every change into that single patch.
- Reference tables and columns by name. Only include what changes — omit unchanged columns and unused optional fields.
- Column: {"name","type","length","is_primary_key","is_auto_increment","is_nullable","is_unique_key","is_index","is_unsigned","default","enum_values"} — use exact type names for pgsql as shown in the schema above.
- Relationship: {"type":"one-to-many","source_table":"users","source_column":"id","target_table":"posts","target_column":"user_id"} — for "one-to-many" the source is the "one" side; for "many-to-one" the source is the "many" (foreign-key) side. Prefer "one-to-many".
- Add "default_type" ("string" | "function" | "number" | "boolean") when a default could be misread — a literal string "CURRENT_TIMESTAMP" or "0" needs "default_type":"string".
- SET columns (MySQL) list their members in "set_values", not "enum_values".
- Index: {"indexes":[{"name":"idx_posts_user_created","type":"index","columns":["user_id","created_at"]}]} on its table — "type" is "index" or "unique"; delete via "deletions".
- Group: {"name":"Billing"}. A group never lists its members — put "parent_name":"Billing" on each table that belongs to it.
- Sticky note: {"sticky_notes":[{"content":"..."}]}.
- Delete via "deletions"; rename via "old_name". Do not include left/top coordinates.

Examples:
Add table: `{"strategy":"merge","tables":[{"name":"posts","comment":"Blog posts","columns":[{"name":"id","type":"bigint","is_primary_key":true,"is_auto_increment":true},{"name":"user_id","type":"bigint","is_index":true},{"name":"title","type":"varchar","length":255},{"name":"body","type":"text","is_nullable":true},{"name":"created_at","type":"timestamp","is_nullable":true},{"name":"updated_at","type":"timestamp","is_nullable":true}]}]}`
Rename table and column (use old_name only when renaming): `{"strategy":"merge","tables":[{"name":"articles","old_name":"posts","columns":[{"name":"content","old_name":"body"}]}]}`
Delete: `{"strategy":"merge","deletions":{"tables":["tmp"],"columns":[{"table":"users","columns":["legacy"]}],"relationships":[{"source_table":"users","source_column":"id","target_table":"posts","target_column":"user_id"}]}}`
Multiple groups with nested tables (every table sets parent_name): `{"strategy":"merge","groups":[{"name":"Auth"},{"name":"Content"}],"tables":[{"name":"users","parent_name":"Auth","columns":[{"name":"id","type":"bigint","is_primary_key":true,"is_auto_increment":true}]},{"name":"roles","parent_name":"Auth","columns":[{"name":"id","type":"bigint","is_primary_key":true,"is_auto_increment":true}]},{"name":"posts","parent_name":"Content","columns":[{"name":"id","type":"bigint","is_primary_key":true,"is_auto_increment":true}]}]}`
