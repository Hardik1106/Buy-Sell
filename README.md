# Buy-Sell Marketplace

A full-stack marketplace app where users can register, list items, browse listings, place orders, and manage deliveries.

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose
- Frontend: React (Vite), React Router, Axios, TailwindCSS

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB (local or cloud)

## Project Setup

1. Clone the repository.
2. Install backend dependencies:

```bash
cd backend
npm install
```

3. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

## Environment Variables

1. Backend environment:

```bash
cd ../backend
copy .env.example .env
```

2. Frontend environment:

```bash
cd ../frontend
copy .env.example .env
```

3. Update the created `.env` files with your own values.

Required backend variables (`backend/.env`):
- `MONGO_URI`
- `JWT_SECRET`
- `OTP_SECRET_KEY`
- `ReCaptcha_Key`

Optional backend variables:
- `GEMINI_API_KEY`
- `CAS_VALIDATE_URL`
- `SERVICE_URL`
- `FRONTEND_URL`

Required frontend variables (`frontend/.env`):
- `VITE_RECAPTCHA_SITE_KEY`

Optional frontend variables:
- `VITE_SSO_LOGIN_URL`
- `VITE_SSO_SERVICE_URL`

## Run the Project

Run backend (Terminal 1):

```bash
cd backend
npm run dev
```

Run frontend (Terminal 2):

```bash
cd frontend
npm run dev
```

Application URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## Notes

- Keep `.env` files private; only `.env.example` should be committed.
- SSO login button appears only when SSO environment variables are configured.
