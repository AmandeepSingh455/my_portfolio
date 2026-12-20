import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { isSpam, validateContact } from '../lib/validate.js';
import { sendContactEmail } from '../lib/mailer.js';

const router = Router();

// Max 5 messages per 15 minutes per IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    ok: false,
    message: 'Too many messages sent. Please wait a few minutes and try again.',
  },
});

router.post('/', contactLimiter, async (req, res) => {
  const body = req.body ?? {};

  // Quietly accept obvious bot submissions without sending anything
  if (isSpam(body)) {
    return res.status(200).json({ ok: true, message: 'Thanks for your message!' });
  }

  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      ok: false,
      message: 'Please fix the highlighted fields.',
      errors,
    });
  }

  try {
    await sendContactEmail(data);
    return res.status(200).json({
      ok: true,
      message: "Thanks! Your message has been sent. I'll get back to you soon.",
    });
  } catch (err) {
    // Log the reason on the server only — never send SMTP details to the browser
    console.error('[contact] Failed to send email:', err.message);
    return res.status(502).json({
      ok: false,
      message:
        'Sorry, your message could not be sent right now. Please try again later or email me directly.',
    });
  }
});

export default router;
