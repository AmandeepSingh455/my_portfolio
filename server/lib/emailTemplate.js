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

const WEBSITE_NAME = 'Amandeep Singh | Portfolio';
const HEADING = 'New Contact Form Submission';

/**
 * Formats submission date and time separately in Indian Standard Time (IST).
 */
export function formatIstDateTime(date) {
  try {
    const formattedDate = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(date);

    const formattedTime = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);

    return {
      date: formattedDate,
      time: `${formattedTime} IST`,
    };
  } catch {
    const iso = date.toISOString();
    return {
      date: iso.slice(0, 10),
      time: `${iso.slice(11, 16)} UTC`,
    };
  }
}

export function buildContactEmail(
  { name, email, phone = '', subject, message },
  { ownerName = 'Amandeep', date = new Date() } = {}
) {
  const { date: submissionDate, time: submissionTime } = formatIstDateTime(date);
  const mailSubject = `New Contact Form Submission - ${name}: ${subject}`;
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(`Re: ${subject}`)}`;

  const textLines = [
    `${WEBSITE_NAME} — ${HEADING}`,
    '',
    `Hello ${ownerName},`,
    '',
    'You have received a new message from the Contact Form on your portfolio website.',
    '',
    `Full Name: ${name}`,
    `Email Address: ${email}`,
  ];
  if (phone) {
    textLines.push(`Phone Number: ${phone}`);
  }
  textLines.push(
    `Subject: ${subject}`,
    `Submission Date: ${submissionDate}`,
    `Submission Time: ${submissionTime}`,
    '',
    'Message:',
    message,
    '',
    '—',
    'Click Reply in Gmail to respond directly to the visitor.'
  );
  const text = textLines.join('\n');

  const e = {
    website: escapeHtml(WEBSITE_NAME),
    heading: escapeHtml(HEADING),
    name: escapeHtml(name),
    email: escapeHtml(email),
    phone: escapeHtml(phone),
    subject: escapeHtml(subject),
    message: escapeHtml(message),
    owner: escapeHtml(ownerName),
    date: escapeHtml(submissionDate),
    time: escapeHtml(submissionTime),
    replyHref: escapeHtml(replyHref),
  };

  const infoRow = (label, valueHtml) => `
                <tr>
                  <td style="padding:11px 0;width:155px;vertical-align:top;font-size:12px;font-weight:600;color:#526160;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px solid #ece6d8;">${label}</td>
                  <td style="padding:11px 0;font-size:15px;line-height:1.45;color:#031211;border-bottom:1px solid #ece6d8;word-break:break-word;">${valueHtml}</td>
                </tr>`;

  const phoneRow = e.phone
    ? infoRow(
        'Phone Number',
        `<a href="tel:${escapeHtml(phone.replace(/\s+/g, ''))}" style="color:#078a94;text-decoration:none;font-weight:500;">${e.phone}</a>`
      )
    : '';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(mailSubject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3efe6;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3efe6;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e3dccb;">
          <!-- Header -->
          <tr>
            <td style="background-color:#031211;padding:26px 28px;border-bottom:3px solid #0AAEBB;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#0AAEBB;">${e.website}</div>
              <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:700;color:#EBE4D3;">${e.heading}</h1>
              <p style="margin:6px 0 0;font-size:13px;color:#b8c0bf;">Direct inquiry received via your portfolio contact form</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 6px;font-size:15px;font-weight:600;color:#031211;">Hello ${e.owner},</p>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:#3b4a49;">You have received a new message from a visitor on your portfolio website.</p>

              <!-- Visitor Details -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #ece6d8;">
                ${infoRow('Full Name', `<strong>${e.name}</strong>`)}
                ${infoRow('Email Address', `<a href="mailto:${e.email}" style="color:#078a94;text-decoration:none;font-weight:500;">${e.email}</a>`)}
                ${phoneRow}
                ${infoRow('Subject', e.subject)}
                ${infoRow('Submission Date', e.date)}
                ${infoRow('Submission Time', e.time)}
              </table>

              <!-- Message -->
              <div style="margin-top:24px;font-size:12px;font-weight:600;color:#526160;text-transform:uppercase;letter-spacing:0.06em;">Message</div>
              <div style="margin-top:8px;padding:16px 18px;background-color:#f8f6f0;border-left:4px solid #0AAEBB;border-radius:8px;font-size:15px;line-height:1.65;color:#031211;white-space:pre-wrap;word-break:break-word;">${e.message}</div>

              <!-- Reply CTA Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;">
                <tr>
                  <td align="center" style="border-radius:999px;background-color:#0AAEBB;">
                    <a href="${e.replyHref}" style="display:inline-block;padding:13px 28px;font-size:14px;font-weight:700;letter-spacing:0.04em;color:#031211;text-decoration:none;border-radius:999px;">Reply to Visitor</a>
                  </td>
                </tr>
              </table>

              <p style="margin:18px 0 0;font-size:13px;line-height:1.5;color:#526160;">You can also press <strong>Reply</strong> directly in Gmail to respond to <strong>${e.name}</strong> (${e.email}).</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 28px;background-color:#0C0C0C;text-align:center;">
              <div style="font-size:12px;font-weight:600;color:#EBE4D3;letter-spacing:0.05em;">${e.website}</div>
              <div style="margin-top:4px;font-size:11px;color:#9aa6a5;">Automated notification sent from your portfolio contact form &middot; ${e.date}, ${e.time}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject: mailSubject, text, html };
}