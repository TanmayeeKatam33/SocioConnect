# SocioConnect — build guide

## 1. Install and verify tools

Install Java 17+, Node 20+, MySQL 8, Git, VS Code, MySQL Workbench, and Postman. In a terminal verify `java -version`, `node -v`, `npm -v`, and `git --version`. Open the extracted `SocioConnect` folder in VS Code. Recommended extensions: Extension Pack for Java, Spring Boot Extension Pack, Tailwind CSS IntelliSense, ESLint, and Prettier.

## 2. Configure MySQL

Fast route: copy root `.env.example` to `.env`, change both passwords, and run `docker compose up -d db`.

Workbench route: connect to localhost, open `database/schema.sql`, execute it, then create the application user if needed. Match `DB_USERNAME` and `DB_PASSWORD` with the values used by the backend. Spring JPA can create/update tables during development; switch `ddl-auto` to `validate` before production.

## 3. Configure and run Spring Boot

Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and a random JWT secret of at least 32 characters. Keep `CLAUDE_API_KEY` only on the server. From `backend`, run the Maven Wrapper (`./mvnw spring-boot:run`; on Windows use `mvnw.cmd spring-boot:run`). Verify `GET http://localhost:8080/api/health` returns `{ "status": "ok" }`.

The included backend is the first secure vertical slice: user entity/repository, register/login, BCrypt password hashing, JWT creation/validation, protected routes, CORS, discover endpoint, like placeholder, and Claude matching adapter. Add modules in this order: profile, likes/matches, reviews, messages/WebSocket, image uploads, safety/reporting, notifications.

## 4. Configure and run React

Inside `frontend`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev`. Open `http://localhost:5173`. Routes reproduce the showcase: `/`, `/login`, `/signup`, `/onboarding`, `/discover`, `/matches`, `/chats`, `/profile`, `/reviews`, `/settings`, `/about`.

The UI uses demo objects initially. Wire one page at a time through `src/services/api.js`: submit auth forms, save the returned token, replace Discover demo data, then implement profile/reviews/chat calls. Add loading, empty, validation, and error states before moving to the next page.

## 5. Match the screenshot accurately

Use an 8px spacing rhythm; white cards with 12px radius, subtle borders and soft shadows; primary gradient `#6337de → #4e3fe6`; lavender active state `#f4f1ff`; dark ink `#16151d`. Desktop app pages use a 220px sidebar. Build mobile navigation below 768px. Use consistent 40–44px form controls and circular avatars. Replace demo Unsplash URLs with licensed, optimized user uploads in production.

Check screens in this order: landing/nav/hero/stats; auth cards; onboarding progress and fields; shared sidebar; Discover profile/compatibility; match grid; chat master-detail; profile/trust; reviews; settings; About. Compare at 1440px, 1024px, 768px, and 390px widths.

## 6. Google Maps

Create a Google Cloud project, enable Maps JavaScript API and Places API, restrict the browser key to your local and production domains, and put it in `frontend/.env` as `VITE_GOOGLE_MAPS_API_KEY`. Use Places Autocomplete in onboarding and store latitude/longitude with the selected city. Never use an unrestricted key. Location permissions must be optional and explained.

## 7. Claude AI matching

Create the Anthropic key and store it as backend-only `CLAUDE_API_KEY`. Extend `ClaudeMatchingService` to call the Messages API with structured, minimal profile fields. Ask for strict JSON containing score and short reasons, validate it server-side, set timeouts/retries, cache results, rate-limit requests, and fall back to deterministic shared-interest/distance scoring. Do not send passwords, phone numbers, exact addresses, chat contents, or unnecessary personal data.

## 8. REST API plan

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | create account |
| POST | `/api/auth/login` | return JWT |
| GET/PUT | `/api/users/me` | current profile |
| GET | `/api/matches/discover` | candidates + score |
| POST | `/api/matches/{id}/like` | like/pass workflow |
| GET | `/api/matches` | mutual matches |
| GET/POST | `/api/reviews` | list/create reviews |
| GET/POST | `/api/conversations/{id}/messages` | chat history/send |
| POST | `/api/reports` | safety report |

Use DTOs rather than returning JPA entities once the endpoints expand. Add pagination, ownership checks, Bean Validation, a global exception handler, and OpenAPI documentation.

## 9. Postman verification

Create environment variables `baseUrl=http://localhost:8080/api` and `token`. Test register with `{ "fullName":"Rahul Sharma", "email":"rahul@example.com", "password":"Password123!", "phone":"9999999999" }`; test login; save `token` from the response; call `/matches/discover` using `Authorization: Bearer {{token}}`; verify missing/expired/modified tokens return 401; verify duplicate email returns 409 and invalid fields return 400.

## 10. Production checklist

Run `npm run build` and backend tests/package. Pin dependency versions, add Flyway migrations, HTTPS, secret management, refresh tokens or secure cookie strategy, email/phone verification, account deletion/export, blocking/reporting, moderation, rate limits, audit logging, file scanning, backups, monitoring, privacy/terms pages, accessibility/keyboard testing, and automated unit/integration/E2E tests. Do not commit `.env` files. Create a GitHub repository, commit small milestones, use feature branches and pull requests, and protect the main branch.
