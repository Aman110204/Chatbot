# WhatsApp Chatbot - Clean Architecture

This project is split into two standalone apps:

- `frontend/` - Next.js UI
- `backend/` - Node.js + Express + Prisma API

There is no root-level package setup. Install and run each app independently.

## Final Structure

```text
root/
├── frontend/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── package.json
│   └── ...
└── backend/
    ├── src/
    │   ├── modules/chat/
    │   ├── modules/qa/
    │   └── ...
    ├── prisma/
    │   ├── migrations/
    │   ├── schema.prisma
    │   └── seed.js
    ├── package.json
    └── ...
```

## Prerequisites

- Node.js 18+
- PostgreSQL

## Backend Setup

Create `backend/.env`:

```env
DATABASE_URL=postgres://localhost:5432/chatbot_db
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Install and run:

```bash
cd backend
npm install
npm run db:deploy
npm run db:generate
npm run db:seed
npm run dev
```

## Frontend Setup

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Install and run:

```bash
cd frontend
npm install
npm run dev
```

## Prisma Migration Workflow

Development schema changes:

```bash
npx prisma migrate dev --name <change_name>
```

Normal run / production:

```bash
npm run db:deploy
```

Rules:

- Never use `prisma migrate reset`
- Never use `prisma migrate dev` in production
- Always commit `backend/prisma/migrations/`
- `db:deploy` only applies pending migrations and does not wipe existing data

## Backend Scripts

```json
{
  "dev": "nodemon src/app.js",
  "start": "node src/app.js",
  "db:deploy": "npx prisma migrate deploy",
  "db:generate": "npx prisma generate",
  "db:seed": "node prisma/seed.js"
}
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send chat message |
| DELETE | `/api/chat/:sessionId` | Reset session |
| POST | `/api/chat/webhook` | WhatsApp inbound webhook |
| GET | `/api/qa` | List all QA entries |
| POST | `/api/qa` | Create QA entry |
| PUT | `/api/qa/:id` | Update QA entry |
| DELETE | `/api/qa/:id` | Delete QA entry |
| GET | `/api/laptops` | List or filter laptops |
| GET | `/api/laptops/:id` | Get laptop by ID |

## WhatsApp Integration

Optional backend environment values:

```env
WHATSAPP_PROVIDER=twilio
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM=+1234567890
WHATSAPP_VERIFY_TOKEN=your_token
```

The internal WhatsApp adapter and chat controller architecture stays unchanged.
