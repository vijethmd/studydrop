# StudyDrop Server

This is the standalone Express backend for Render deployment.

## Root directory for Render

`server`

## Local run

```bash
cd server
npm install
npm run dev
```

The server runs on `http://localhost:4000` by default.

## Environment variables

Copy `.env.example` to `.env` and fill in:

```bash
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Endpoints

- `GET /`
- `GET /api/health`
- `GET /api/config`

## Render settings

- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
