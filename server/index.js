import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import contactRouter from './routes/contact.js';
import { verifyMailer } from './lib/mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);

app.disable('x-powered-by');
if (process.env.TRUST_PROXY && process.env.TRUST_PROXY !== '0') {
  app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
}

// Basic security headers
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
});

// CORS: only the configured frontend origin(s) may call the API
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  '/api',
  cors({
    origin(origin, callback) {
      // Same-origin requests and tools like curl send no Origin header
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST'],
  })
);

app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/contact', contactRouter);

// Unknown API routes
app.use('/api', (req, res) => res.status(404).json({ ok: false, message: 'Not found' }));

// Optionally serve the built React app (npm run build → ../dist)
if (process.env.SERVE_CLIENT === 'true') {
  const distDir = path.resolve(__dirname, '../dist');
  app.use(express.static(distDir));
  app.get('*', (req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

// Malformed JSON or oversized body → clean 400 instead of a stack trace
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
    return res.status(400).json({ ok: false, message: 'Invalid request.' });
  }
  console.error('[server] Unexpected error:', err);
  return res.status(500).json({ ok: false, message: 'Something went wrong.' });
});

app.listen(PORT, () => {
  console.log(`[server] API running on http://localhost:${PORT}`);
  verifyMailer()
    .then(() => console.log('[mail] SMTP login OK — ready to send emails'))
    .catch((err) =>
      console.error(
        '[mail] SMTP check FAILED — emails will not send until this is fixed:',
        err.message
      )
    );
});
