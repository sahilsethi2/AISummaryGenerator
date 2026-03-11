# AI Sales Summary Generator

> A production-grade internal tool that allows employees to upload sales datasets and automatically receive an AI-generated executive summary via email.

Built with **React + Vite**, **Node.js + Express**, **Google Gemini / Groq LLM**, and **Docker**.

---

## Architecture

```
User Upload → React SPA → Node.js API → Data Parser → LLM Analysis → Email Service → Email Delivered
```

```
ai-sales-summary-tool/
├── frontend/               # React + Vite + TailwindCSS SPA
│   ├── src/
│   │   ├── components/
│   │   │   └── FileUpload.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── ...
├── backend/                # Node.js + Express API
│   ├── src/
│   │   ├── controllers/
│   │   │   └── uploadController.js
│   │   ├── services/
│   │   │   ├── llmService.js
│   │   │   ├── emailService.js
│   │   │   └── dataParser.js
│   │   ├── middleware/
│   │   │   └── security.js
│   │   ├── routes/
│   │   │   └── uploadRoutes.js
│   │   ├── config/
│   │   │   ├── env.js
│   │   │   ├── logger.js
│   │   │   └── swagger.js
│   │   └── server.js
│   └── ...
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── .env.example
├── .github/workflows/ci.yml
└── README.md
```

---

## Running Locally

### Prerequisites

- **Node.js** 18+
- **npm** 9+
- **Docker** & **Docker Compose** (optional, for containerized run)

### 1. Clone & Configure

```bash
git clone <repository-url>
cd ai-sales-summary-tool

# Copy env template and fill in your keys
cp .env.example .env
```

### 2. Run with Docker (Recommended)

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000
- **Swagger Docs:** http://localhost:5000/api/docs

### 3. Run Without Docker

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend (separate terminal):**
```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `LLM_PROVIDER` | LLM provider (`gemini` or `groq`) | `gemini` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `GROQ_API_KEY` | Groq API key (if using Groq) | `gsk_...` |
| `SMTP_HOST` | SMTP server host | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username/email | `user@gmail.com` |
| `SMTP_PASS` | SMTP password/app password | `xxxx xxxx xxxx xxxx` |
| `FRONTEND_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `MAX_FILE_SIZE_MB` | Max upload file size in MB | `10` |

---

## API Documentation

Swagger UI is available at:

```
http://localhost:5000/api/docs
```

### `POST /api/upload`

**Request:** `multipart/form-data`
- `file` — `.csv` or `.xlsx` file (max 10MB)
- `email` — recipient email address

**Response:**
```json
{
  "status": "success",
  "message": "Summary generated and sent successfully.",
  "data": {
    "insights": { ... },
    "summary": "...",
    "elapsedMs": 4521
  }
}
```

### `GET /api/health`

Returns server health status.

---

## Security Measures

### Rate Limiting
- **10 requests per minute** per IP on all `/api/` routes
- Uses `express-rate-limit` with standard headers

### CORS Protection
- Only the configured `FRONTEND_URL` origin is allowed
- Restricted to `GET` and `POST` methods

### File Validation
- Only `.csv`, `.xlsx`, and `.xls` files accepted
- Maximum file size: **10MB** (configurable)
- Files are cleaned up immediately after processing

### HTTP Security Headers
- **Helmet.js** applies security headers (CSP, HSTS, X-Frame-Options, etc.)

### Secret Management
- All secrets stored in `.env` (never committed)
- `.gitignore` excludes `.env`, `node_modules/`, `uploads/`, logs

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel --prod
```

Set `VITE_API_URL` to your backend URL.

### Backend → Render
1. Create a new **Web Service** on Render
2. Point to the `backend/` directory
3. Build command: `npm ci`
4. Start command: `node src/server.js`
5. Add all environment variables

### Deployment URLs (example)

| Service | URL |
|---|---|
| Frontend | `https://ai-summary.vercel.app` |
| Backend | `https://ai-summary-api.onrender.com` |
| Swagger Docs | `https://ai-summary-api.onrender.com/api/docs` |

---

## CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every PR and push to `main`:

1. **Backend CI** — Install deps → Lint → Test
2. **Frontend CI** — Install deps → Lint → Build
3. **Docker Validation** — Verify both Dockerfiles build successfully

---

## Test Data

A sample CSV file is included at `test-data/sales_q1_2026.csv` for testing.

---

## License

Internal tool — All rights reserved.
