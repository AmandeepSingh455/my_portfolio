# Portfolio backend server

Optional Express server providing `/api/health`, CORS, security headers, and static hosting for the built React app (`SERVE_CLIENT=true`). Contact form emails are handled directly on the frontend via EmailJS.

## Setup

```bash
npm run server:install
cp server/.env.example server/.env   # Windows: copy server\.env.example server\.env
```

## Run & Test

```bash
npm run server          # API on http://localhost:5000
cd server && npm test   # Express app & health endpoint tests
```
