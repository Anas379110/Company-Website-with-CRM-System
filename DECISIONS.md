# Architecture Decisions — Company Website with Lead CRM

## ADR 01: First-party analytics collector instead of client-only GA4

**Context:** The card calls for funnel analytics. GA4 needs an external
account and is hard to verify honestly in a build.

**Decision:** The backend collects first-party events (`POST /api/events`)
and aggregates a funnel per unique visitor. GA4 stays an env-wired option,
not a claimed integration.

**Trade-off:** A simpler event model than GA4, but every number shown in the
CRM board comes from data this system actually recorded.

## ADR 02: Pluggable email sender, file outbox by default

**Context:** SendGrid delivery requires a paid/verified account.

**Decision:** `sequences.js` picks the SendGrid transport only when
`SENDGRID_API_KEY` is set; otherwise it writes messages to
`backend/outbox/`, which tests assert against.

**Trade-off:** The SendGrid path is code-reviewed but not exercised here;
the README says so explicitly.

## ADR 03: Real MongoDB everywhere instead of a mock

**Context:** Persistence claims must be verifiable.

**Decision:** Tests and dev run `mongodb-memory-server`, which downloads a
real `mongod` binary; compose runs `mongo:7`. No query is mocked.

**Trade-off:** Slightly slower test startup for honest coverage.

## ADR 04: Forward-only pipeline transitions

**Context:** A CRM board that allows arbitrary stage moves hides process
errors.

**Decision:** `new → contacted → qualified → won`, with `lost` reachable from
any active stage; anything else returns 409.

**Trade-off:** No backward moves (a "re-open" would be a new lead).
