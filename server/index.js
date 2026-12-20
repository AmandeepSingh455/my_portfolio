import 'dotenv/config';
import { createApp } from './app.js';
import { getSmtpConfig, verifyMailer } from './lib/mailer.js';

const PORT = Number(process.env.PORT || 5000);
const app = createApp();

app.listen(PORT, () => {
  console.log(`[server] API running on http://localhost:${PORT}`);
  const { user, pass } = getSmtpConfig();
  if (!user || !pass) {
    console.warn(
      '[mail] SMTP credentials not configured — fill in SMTP_USER and SMTP_PASS in server/.env'
    );
    return;
  }

  verifyMailer()
    .then(() => console.log('[mail] SMTP login OK — ready to send emails'))
    .catch((err) =>
      console.error(
        '[mail] SMTP check FAILED — emails will not send until this is fixed:',
        err.message
      )
    );
});