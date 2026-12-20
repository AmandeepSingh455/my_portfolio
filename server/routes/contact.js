import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { isSpam, validateContact } from '../lib/validate.js';
import { sendContactEmail } from '../lib/mailer.js';

const SUCCESS_MESSAGE =
  "Message sent successfully! Thank you for reaching out. I'll get back to you soon.";
const FAILURE_MESSAGE = 'Unable to send your message. Please try again.';

/**
 * Creates the /api/contact router with configurable mail sender and rate limits.
 */
export function createContactRouter({
  sendEmail = sendContactEmail,
  rateLimitOptions = {},
} = {}) {
  const router = Router();
  const inFlightKeys = new Set();

  // Max 5 messages per 15 minutes per IP (overridable in tests)
  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      message: 'Too many messages sent. Please wait a few minutes and try again.',
    },
    ...rateLimitOptions,
  });

  router.post('/', contactLimiter, async (req, res) => {
    const body = req.body ?? {};

    // Quietly accept obvious bot submissions without sending anything
    if (isSpam(body)) {
      return res.status(200).json({ ok: true, message: SUCCESS_MESSAGE });
    }

    const { data, errors } = validateContact(body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Please fix the highlighted fields.',
        errors,
      });
    }

    // Prevent concurrent duplicate submissions of the exact same payload
    const dedupeKey = `${data.email}|${data.subject}|${data.message}`;
    if (inFlightKeys.has(dedupeKey)) {
      return res.status(409).json({
        ok: false,
        message: 'Your message is already being sent. Please wait.',
      });
    }

    inFlightKeys.add(dedupeKey);
    try {
      await sendEmail(data);
      return res.status(200).json({
        ok: true,
        message: SUCCESS_MESSAGE,
      });
    } catch (err) {
      // Log the reason on the server only — never expose SMTP credentials or internals
      console.error('[contact] Failed to send email:', err.message);
      return res.status(502).json({
        ok: false,
        message: FAILURE_MESSAGE,
      });
    } finally {
      inFlightKeys.delete(dedupeKey);
    }
  });

  return router;
}

export default createContactRouter();