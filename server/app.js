import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { createContactRouter } from './routes/contact.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DEV_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

/**
 * Builds the Express application (isolated from app.listen for testing).
 */
export function createApp({ sendEmail, rateLimitOptions } = {}) {
  const app = express();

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

  // CORS: only configured frontend origins (plus localhost in non-production when unset)
  const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(
    '/api',
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (process.env.NODE_ENV !== 'production' && LOCAL_DEV_ORIGIN_RE.test(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ['GET', 'POST'],
    })
  );

  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/contact', createContactRouter({ sendEmail, rateLimitOptions }));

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
    return res.status(500).json({ ok: false, message: 'Unable to send your message. Please try again.' });
  });

  return app;
}