# Architecture — Company Website with Lead CRM

## Overview
One Node/Express service serves both the built Angular app and a JSON API.
MongoDB stores leads (with per-lead timelines), and first-party analytics
events. A lead's full journey is tracked: capture → pipeline moves →
automated follow-up emails.

## Components
- **Frontend (Angular SPA):** public pages (home, services, about, contact)
  plus `/admin`, the CRM board. Route-level lazy loading; critical CSS is
  inlined at build time.
- **API layer (Express):** resource-oriented endpoints under `/api`:
  `POST /leads` (capture), `GET /leads`, `POST /leads/:id/stage`,
  `GET /pipeline`, `POST /events`, `GET /analytics/funnel`.
- **Business logic:** pipeline rules (forward-only stage transitions with 409
  on invalid moves) and the sequence engine (`sequences.js`) are isolated from
  the HTTP layer for testability.
- **Data layer (MongoDB):** leads, timeline entries, analytics events;
  indexes on `stage`, `email`, `visitor`, `name`.
- **Email automation:** pluggable sender — SendGrid when `SENDGRID_API_KEY`
  is set, otherwise a file outbox (the verified local path).

## Data flow
Visitor → Angular page tracks a first-party event → contact form submits
`POST /api/leads` → lead stored + welcome sequence fires → CRM board moves
the lead forward → each move fires the stage's sequence step → funnel report
aggregates unique visitors per step.

## Scaling notes
Stateless app service; MongoDB is the only stateful component and can move to
a managed instance via `MONGODB_URI`. Nginx terminates HTTP in front (gzip,
static caching) and can fan out to multiple app replicas.
