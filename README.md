# SocioConnect

Full-stack starter based on the supplied SocioConnect UI showcase.

## Stack

- React 18 + Vite + Tailwind CSS
- Spring Boot 3 / Java 17 / Maven Wrapper
- MySQL 8 + Spring Data JPA
- JWT authentication
- Claude API adapter (server-side)
- Google Maps JavaScript API (client-side)
- REST API

## Project map

```text
SocioConnect/
├── frontend/                 React UI
│   ├── src/components/       shared layout/components
│   ├── src/pages/            showcase screens
│   └── src/services/         REST client
├── backend/                  Spring Boot REST API
│   ├── .mvn/wrapper/         Maven Wrapper configuration
│   └── src/main/java/...     auth, users, matching, config
├── database/schema.sql       optional manual database bootstrap
├── docs/BUILD_GUIDE.md       step-by-step implementation guide
├── .env.example              required variables
└── docker-compose.yml        local MySQL
```

## Quick start

1. Copy `.env.example` to `.env` and replace secrets.
2. Start MySQL: `docker compose up -d db` (or create `socioconnect` in Workbench).
3. Backend: `cd backend`, then `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
4. Frontend: `cd frontend`, run `npm install`, copy `.env.example` to `.env`, then `npm run dev`.
5. Open `http://localhost:5173`. Demo UI works before backend wiring is complete.

See `docs/BUILD_GUIDE.md` for the complete sequence and Postman checklist.
