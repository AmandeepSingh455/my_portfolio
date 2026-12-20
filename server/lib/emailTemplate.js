// Builds the notification email (subject, plain-text and HTML versions).
// No dependencies, so it can be tested without sending anything.

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SOURCE = 'My Personal Portfolio Website';

function formatReceivedAt(date) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function buildContactEmail({ name, email, subject, message }, { ownerName = 'Amandeep', date = new Date() } = {}) {
  const receivedAt = formatReceivedAt(date);
  const mailSubject = `New Portfolio Message - ${name}`;

  const text = [
    `Hello ${ownerName},`,
    '',
    'You have received a new message through your portfolio website.',
    '',
    `Visitor Name: ${name}`,
    `Visitor Email: ${email}`,
    `Subject: ${subject}`,
    `Received Through: ${SOURCE}`,
    `Received At: ${receivedAt} (IST)`,
    '',
    'Message:',
    message,
    '',
    '—',
    'You can reply directly to the visitor using their email address (just hit Reply).',
  ].join('\n');

  const e = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    subject: escapeHtml(subject),
    message: escapeHtml(message),
    owner: escapeHtml(ownerName),
    source: escapeHtml(SOURCE),
    receivedAt: escapeHtml(receivedAt),
  };

  const row = (label, value) => `
          <tr>
            <td style="padding:10px 0;width:150px;vertical-align:top;font-size:13px;color:#5b6b6a;text-transform:uppercase;letter-spacing:0.06em;">${label}</td>
            <td style="padding:10px 0;font-size:15px;color:#031211;">${value}</td>
          </tr>`;

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(mailSubject)}</title></head>
<body style="margin:0;padding:0;background:#f3efe6;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3dccb;">
        <tr>
          <td style="background:#031211;padding:24px 28px;">
            <div style="font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#0AAEBB;">Portfolio Contact</div>
            <div style="margin-top:6px;font-size:22px;font-weight:700;color:#EBE4D3;">New message from ${e.name}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <p style="margin:0 0 6px;font-size:15px;color:#031211;">Hello ${e.owner},</p>
            <p style="margin:0 0 20px;font-size:15px;color:#3b4a49;">You have received a new message through your portfolio website.</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #ece6d8;border-bottom:1px solid #ece6d8;">
              ${row('Visitor Name', e.name)}
              ${row('Visitor Email', `<a href="mailto:${e.email}" style="color:#078a94;text-decoration:none;">${e.email}</a>`)}
              ${row('Subject', e.subject)}
              ${row('Received Through', e.source)}
              ${row('Received At', `${e.receivedAt} (IST)`)}
            </table>

            <div style="margin-top:22px;font-size:13px;color:#5b6b6a;text-transform:uppercase;letter-spacing:0.06em;">Message</div>
            <div style="margin-top:8px;padding:16px 18px;background:#f8f6f0;border-left:3px solid #0AAEBB;border-radius:8px;font-size:15px;line-height:1.6;color:#031211;white-space:pre-wrap;word-wrap:break-word;">${e.message}</div>

            <p style="margin:24px 0 0;font-size:14px;color:#3b4a49;">You can reply directly to the visitor using their email address — just hit <strong>Reply</strong>.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 28px;background:#f8f6f0;font-size:12px;color:#8a9493;">Sent automatically from the contact form on your portfolio website.</td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject: mailSubject, text, html };
}
