# Backend

NestJS API for the Wallet Operations Portal.

## Run

```bash
npm install
npm run start:dev
```

Default URL: `http://localhost:3000`  
Swagger: `http://localhost:3000/api/v1/docs`

Copy/adjust `.env` for Postgres (see root README). Postgres can be started from the repo root with `docker-compose up -d`.

## Scripts

| Command | What it does |
|---------|----------------|
| `npm run start:dev` | Watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled app |
| `npm test` | Unit tests |
| `npm run test:e2e` | e2e suite |

## Modules

| Module | Responsibility |
|--------|----------------|
| `users` | Create / list / get / update users |
| `wallets` | Create / list / get wallets |
| `transactions` | Credit, debit, list by wallet |
| `reports` | Daily summary aggregates |
| `dashboard` | Portal-wide totals for the home screen |

Global prefix: `api/v1`. Validation pipe is global (`whitelist`, `transform`, `forbidNonWhitelisted`).

## Notes for reviewers

- Debit path refuses amounts larger than the locked balance.
- Idempotent `referenceId` on credit/debit.
- Duplicate email/phone rejected with `409` on create and update.
