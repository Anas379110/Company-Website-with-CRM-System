# Qamar Digital — Corporate Website with Integrated CRM

A corporate marketing site for a fictional web studio, with a built-in lead
CRM: pipeline stages, stage-based email follow-up automation, and first-party
funnel analytics. English-only by design.

All company names, leads and metrics are fictional content created for
presentation purposes.

## Stack

- **Frontend:** Angular 19 + TypeScript — route-level lazy loading, inlined
  critical CSS, reactive forms.
- **Backend:** Node.js + Express + Mongoose (MongoDB).
- **Email automation:** pluggable sender — a SendGrid transport activates when
  `SENDGRID_API_KEY` is set; otherwise a local file outbox (used in tests and
  development).
- **Analytics:** first-party event collector (`POST /api/events`) with a
  funnel report (`GET /api/analytics/funnel`).
- **Delivery:** multi-stage Dockerfile; docker-compose with MongoDB and an
  Nginx reverse proxy (gzip + static caching).

## What is verified in this build

- **MongoDB persistence** — tests and local dev run against a real `mongod`
  via `mongodb-memory-server` (no mock); `docker-compose` uses `mongo:7`.
- **Pipeline rules** — leads move only forward through
  `new → contacted → qualified → won` (or `lost`); invalid moves return 409.
- **Email sequences** — capturing a lead and each stage move fires the
  matching template; verified via the file outbox (`backend/outbox/`).
  SendGrid is wired by environment but requires an account and is therefore
  not claimed as verified here.
- **Funnel analytics** — events collected from the site are aggregated per
  unique visitor: `page_view → service_view → contact_start → lead_submitted`.
- **Frontend delivery** — production build splits one lazy chunk per route and
  inlines critical CSS (verified in the build output).
- **Tests** — 3 backend test cases (lead capture + welcome email, pipeline
  transitions + sequence firing, funnel aggregation) pass (`npm test`).

## Run it

Development (API on :8100, in-process MongoDB, serves the built frontend):

```sh
cd backend && npm ci && npm test && npm start
```

Full stack with Nginx:

```sh
docker compose up --build   # site on http://localhost:8080
```

## Structure

```
frontend/   Angular app (pages: home, services, about, contact, admin CRM board)
backend/    Express API: leads, pipeline, sequences, events, funnel
deploy/     nginx.conf (gzip, static caching)
docs/screenshots/  every page, desktop 1366px and mobile 390px
```

## Screenshots

| Home (desktop) | CRM admin (desktop) |
|---|---|
| ![home](docs/screenshots/desk-home.png) | ![admin](docs/screenshots/desk-admin.png) |

| Contact (mobile) | Home (mobile) |
|---|---|
| ![contact](docs/screenshots/mob-contact.png) | ![home mobile](docs/screenshots/mob-home.png) |
