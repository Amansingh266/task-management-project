# TaskFlow – Task Management App

A full-stack task/project management app: React (Vite) frontend + Express/MongoDB backend with JWT auth.

## Project structure
```
client/   React + Vite frontend
server/   Express + MongoDB API
```

## Local setup

### 1. Backend
```bash
cd server
cp .env.example .env   # then fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev             # http://localhost:5000
```

### 2. Frontend
```bash
cd client
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:5000/api
npm install
npm run dev             # http://localhost:5173
```

## Environment variables

**server/.env**
| Variable | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random secret used to sign auth tokens |
| `CLIENT_URL` | URL of the deployed frontend (for CORS) |

**client/.env**
| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the deployed API, e.g. `https://your-api.onrender.com/api` |

## Deploying

- **Backend**: deploy `server/` to Render/Railway/Fly.io. Set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (your frontend's deployed URL) in the host's environment variable settings — never commit real values.
- **Frontend**: deploy `client/` to Vercel/Netlify. Build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to your deployed backend's `/api` URL in the host's environment variable settings.

## Notes
- The app also works fully offline/demo-only (no backend) using `localStorage` — useful for quick UI preview.
