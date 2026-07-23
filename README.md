# Wallet Operations Portal

NestJS + PostgreSQL API with a React (Vite) admin UI for users, wallets, ledger movements, and daily summaries.

## Stack

- Backend: NestJS, TypeORM, PostgreSQL, Swagger
- Frontend: React, Vite, Ant Design, TanStack Query, Axios
- Infra: Docker Compose for PostgreSQL

## Quick Start

```bash
git clone <repo-url>
cd wallet-operations

docker-compose up -d

cd backend
cp .env.example .env
npm install
npm run start:dev

cd ../frontend
npm install
npm run dev
```

### URLs

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/v1/docs`
- Frontend: `http://localhost:5173`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Purpose |
|----------|---------|
| `PORT` | HTTP port (default `3000`) |
| `NODE_ENV` | `development` enables TypeORM synchronize, `production` disables it |
| `DATABASE_HOST` | PostgreSQL host |
| `DATABASE_PORT` | PostgreSQL port |
| `DATABASE_USERNAME` | Database username |
| `DATABASE_PASSWORD` | Database password |
| `DATABASE_NAME` | Database name |

### Frontend (`frontend/.env`)

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | Defaults to `/api/v1` |

---

## Project Structure

```
wallet-operations/
├── backend/
│   └── src/
│       ├── common/
│       ├── modules/
│       │   ├── users/
│       │   ├── wallets/
│       │   ├── transactions/
│       │   ├── reports/
│       │   └── dashboard/
├── frontend/
├── Snapshots/
└── docker-compose.yml
```

Shared utilities such as enums, validation, constants, money helpers, and base entities are located under:

```
backend/src/common
```

---

## Architecture

### Backend

- Feature-based NestJS architecture.
- Controllers handle HTTP requests and Swagger documentation only.
- Services contain business logic.
- TypeORM repositories handle persistence.
- Shared utilities (BaseEntity, validators, enums, constants, money helpers) are reused across modules.

### Transaction Processing

Financial operations are designed for correctness and consistency.

- Credit and debit execute inside a database transaction.
- Wallet rows are locked using **pessimistic write locking** to prevent concurrent balance updates.
- Every transaction stores both `balanceBefore` and `balanceAfter`.
- A unique `referenceId` provides **idempotency**, ensuring duplicate requests do not create duplicate ledger entries.

### Frontend

- React + Vite
- Ant Design UI
- TanStack Query for server state management
- Axios for API communication

### Infrastructure

Docker Compose provisions PostgreSQL locally while the backend and frontend run directly on the host for faster development.

---

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/users` | Create user |
| GET | `/users` | List users |
| GET | `/users/:id` | Get user |
| PATCH | `/users/:id` | Update user |
| POST | `/wallets` | Create wallet |
| GET | `/wallets` | List wallets |
| GET | `/wallets/:id` | Wallet details |
| POST | `/wallets/:id/credit` | Credit wallet |
| POST | `/wallets/:id/debit` | Debit wallet |
| GET | `/wallets/:id/transactions` | Wallet ledger |
| GET | `/reports/daily-summary?date=` | Daily report |
| GET | `/dashboard/summary` | Dashboard summary |

---

## API Response Format

Successful responses

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {}
}
```

Error responses

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed.",
  "timestamp": "...",
  "path": "/api/v1/..."
}
```

---

## Financial Design

Money values are stored as PostgreSQL `numeric`.

To eliminate floating-point precision issues:

- All calculations are performed internally using integer cents.
- Values are converted back to decimal strings before persistence.
- Negative balances are prevented through both application logic and a database check constraint.

---

## Design Decisions

### Schema Synchronization

TypeORM `synchronize` is enabled during local development for faster setup.

Production disables synchronization and should use migrations.

### Currency

The project uses PKR only to keep the assessment focused on wallet correctness instead of multi-currency support.

### Authentication

Authentication was intentionally left out because the assessment focuses on wallet operations and ledger integrity.

The project structure allows authentication middleware to be added without changing module boundaries.

### Wallet Status

Wallets support:

- ACTIVE
- BLOCKED

Only ACTIVE wallets can perform credit and debit operations.

### Data Integrity

The application enforces:

- One wallet per user
- No negative balances
- Transaction atomicity
- Row-level locking
- Idempotent transaction processing
- Indexed ledger queries for reporting performance

---

## How to Verify

1. Create a user.
2. Update the user's information.
3. Create a wallet.
4. Attempt to create another wallet for the same user (should fail).
5. Credit the wallet using a new `referenceId`.
6. Repeat the same credit request with the same `referenceId` (balance should not change).
7. Attempt to debit more than the available balance (returns `422`).
8. View the wallet ledger and verify `balanceBefore` and `balanceAfter`.
9. Open the daily report and filter by date.

---

## Concurrency

Concurrent credit and debit requests against the same wallet are serialized using PostgreSQL row-level locking (`SELECT ... FOR UPDATE`).

Duplicate requests are safely handled using a unique `referenceId`.

- Same request → existing transaction returned.
- Same reference with different details → HTTP `409 Conflict`.

---

## Assumptions

- One wallet per user.
- Currency is PKR.
- User display name is stored as `fullName`.
- Wallet status determines whether transactions are allowed.
- Inactive users cannot create wallets or perform transactions.
- Blocked wallets are counted as inactive in reports.
- Successful responses follow the `{ success, message, data }` format.

---

## AI Usage

AI-assisted development tools (ChatGPT, Cursor, and Bolt.new) were used to accelerate research, boilerplate generation, documentation, and frontend UI prototyping. Bolt.new was primarily used for frontend design exploration through prompt engineering. All architecture decisions, business logic, transaction handling, concurrency controls, validation rules, and the final implementation were reviewed, adapted, and validated manually.

---

## Screenshots

### Dashboard

![Dashboard](Snapshots/Dashboard.png)

### Users

![Users](Snapshots/Users.png)

### Wallets

![Wallets](Snapshots/Wallets.png)

### Wallet Details

![Wallet Details](Snapshots/Wallet-Details.png)

### Transactions

![Transactions](Snapshots/Transactions.png)

### Reports

![Reports](Snapshots/Reports.png)

---

## Demo

```bash
docker-compose up -d

cd backend
npm install
npm run start:dev

cd ../frontend
npm install
npm run dev
```

Then complete the verification steps described above.
