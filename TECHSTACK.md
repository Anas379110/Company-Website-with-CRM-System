# Technologies Used — Company Website with Lead CRM System

- Angular 19 (lazy routes, inlined critical CSS)
- TypeScript
- Node.js + Express
- MongoDB (Mongoose; `mongodb-memory-server` for local/tests, `mongo:7` in compose)
- Nginx (gzip + static caching, in docker-compose)
- Docker (multi-stage build, docker-compose)

Optional, environment-wired (require external accounts, not claimed as verified):
- SendGrid (mail transport activates with `SENDGRID_API_KEY`)
- Google Analytics 4 (the first-party collector is the verified path)
