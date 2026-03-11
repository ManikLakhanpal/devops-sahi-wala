# Sales Insight Automator

A secure, containerized application where team members can upload sales data (CSV/XLSX) and receive an AI-generated executive brief directly in their inbox.

**Rabbitt AI** – Quick-Response Tool for Sales Teams

## Features

- **Upload** CSV or XLSX sales data (max 5MB)
- **AI Summary** – LangChain + OpenAI generates a professional executive brief
- **Email Delivery** – Resend sends the summary to the requested address
- **Swagger/OpenAPI** – Live API documentation at `/api-docs`

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, MVC architecture
- **AI:** LangChain with OpenAI API
- **Email:** Resend

## Quick Start with Docker

Use `docker compose` (v2) to run the full stack locally.

### Prerequisites

- Docker
- `docker compose` v2 (run `docker compose version` to verify)

### Steps

1. **Clone and configure**

   ```bash
   git clone <repo-url>
   cd rabbitAI
   cp .env.example .env
   ```

2. **Edit `.env`** – Add your API keys:

   - `OPENAI_API_KEY` – From [OpenAI](https://platform.openai.com/api-keys)
   - `RESEND_API_KEY` – From [Resend](https://resend.com/api-keys)

3. **Run the stack**

   ```bash
   docker compose up --build
   ```

4. **Access**

   - Frontend: http://localhost:7326
   - Backend API: http://localhost:7325
   - Swagger docs: http://localhost:7325/api-docs

5. **Stop**

   ```bash
   docker compose down
   ```

## Local Development

### Backend

```bash
cd backend
npm install
cp ../.env.example .env   # Edit with your keys
npm run dev
```

Runs on http://localhost:7325

### Frontend

```bash
cd frontend
npm install
# Set NEXT_PUBLIC_API_URL=http://localhost:7325 in .env.local
npm run dev
```

Runs on http://localhost:3000 (or 7326 if PORT=7326)

## API

### POST `/api/insight`

Upload sales data and receive an AI summary via email.

- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `file` – CSV or XLSX (max 5MB)
  - `email` – Recipient email

**Example (curl):**

```bash
curl -X POST http://localhost:7325/api/insight \
  -F "file=@backend/test-data/sales_q1_2026.csv" \
  -F "email=you@example.com"
```

## Security Overview

- **Helmet** – Security headers (XSS, clickjacking, MIME sniffing)
- **Rate limiting** – 10 requests per 15 minutes per IP on `/api/insight`
- **CORS** – Restricted to frontend origin (configurable via `CORS_ORIGIN`)
- **File validation** – Whitelist `.csv`/`.xlsx`, max 5MB
- **Input sanitization** – express-validator for email
- **No sensitive data in logs**

## Environment Variables

See [`.env.example`](.env.example) for all configuration keys.

| Variable              | Description                    |
| --------------------- | ------------------------------ |
| `PORT`                | Backend port (default: 7325)   |
| `OPENAI_API_KEY`      | OpenAI API key                 |
| `RESEND_API_KEY`      | Resend API key                 |
| `CORS_ORIGIN`         | Allowed frontend origin        |
| `NEXT_PUBLIC_API_URL` | Backend URL (frontend)         |

## CI/CD

GitHub Actions runs on pull requests to `main`:

- Backend: `npm ci`, `npm run lint`
- Frontend: `npm ci`, `npm run build`, `npm run lint`
- Docker: Build backend and frontend images

## Project Structure

```
rabbitAI/
├── backend/           # Node.js Express API (MVC)
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   ├── test-data/
│   └── Dockerfile
├── frontend/          # Next.js SPA
│   ├── app/
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## License

MIT
