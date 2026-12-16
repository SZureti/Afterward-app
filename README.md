# Afterward

![Brand Board](docs/brand-board.png)

Afterward is a private food and symptom journal. Users can record what they ate and how they felt, then look back at their own history in one timeline.

It helps you to become more self-aware of what foods align with your body by keeping a record of what happened Afterward.

_Afterward is not a diagnostic tool._

**Status:** in development. See the [build checklist](Plan/Plan.md) for progress.

## Planned Features

- Register, log in and manage your account
- Create, view, edit, and delete meals, food items and symptoms
- Search foods with USDA FoodData Central
- Look up packaged foods by barcode with Open Food Facts
- Review a timeline and dashboard of your own entries
- Export your history as a CSV file

## Tech Stack

| Area           | Tools                                          |
| -------------- | ---------------------------------------------- |
| Frontend       | React, Vite, Tailwind CSS, React Router, Axios |
| Backend        | Django, Django REST Framework, SimpleJWT       |
| Data           | PostgreSQL, Redis                              |
| Infrastructure | Docker Compose, Nginx, Gunicorn, AWS EC2       |

## Privacy

- Each user can only see their own records.
- API keys and other secrets stay in the server, in a `.env` file that is never exposed.
