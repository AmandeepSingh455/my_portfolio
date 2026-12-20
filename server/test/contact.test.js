import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanLine, cleanMultiline, isSpam, isValidEmail, validateContact } from '../lib/validate.js';
import { buildContactEmail, escapeHtml, formatIstDateTime } from '../lib/emailTemplate.js';
import { getSmtpConfig, resetTransporter, sendContactEmail, setTransporter } from '../lib/mailer.js';
import { createApp } from '../app.js';

const valid = {
  name: 'Rahul Sharma',
  email: 'rahul@gmail.com',
  subject: 'Freelance Web Development Opportunity',
  message: 'Hi Amandeep, I visited your portfolio and would like to discuss a website development project with you.',
};

afterEach(() => {
  resetTransporter();
});

async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('accepts a valid submission (with and without phone)', () => {
  const { data, errors } = validateContact(valid);
  assert.deepEqual(errors, {});
  assert.equal(data.name, 'Rahul Sharma');
  assert.equal(data.phone, '');

  const withPhone = validateContact({ ...valid, phone: '+91 98765 43210' });
  assert.deepEqual(withPhone.errors, {});
  assert.equal(withPhone.data.phone, '+91 98765 43210');
});

test('requires every required field and validates optional phone', () => {
  const { errors } = validateContact({});
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'message', 'name', 'subject']);

  const badPhone = validateContact({ ...valid, phone: 'not-a-phone!' });
  assert.ok(badPhone.errors.phone);
});

test('rejects bad emails, accepts good ones', () => {
  for (const bad of [
    'rahul',
    'rahul@',
    '@gmail.com',
    'rahul@gmail',
    'ra hul@gmail.com',
    'a@b.c',
    'x@y.com\nBcc: z@z.com',
  ]) {
    assert.equal(isValidEmail(bad), false, bad);
  }
  for (const good of ['rahul@gmail.com', 'first.last+tag@sub.domain.co.in', 'a_b@x-y.io']) {
    assert.equal(isValidEmail(good), true, good);
  }
});

test('strips CR/LF from single-line fields (header injection)', () => {
  assert.equal(cleanLine('Hello\r\nBcc: evil@x.com'), 'Hello Bcc: evil@x.com');
  const { data } = validateContact({ ...valid, subject: 'Hi\r\nBcc: evil@x.com' });
  assert.ok(!/[\r\n]/.test(data.subject));
});

test('keeps line breaks in the message but removes control characters', () => {
  assert.equal(cleanMultiline('Line 1\r\nLine 2\u0007\n\n\n\nLine 3'), 'Line 1\nLine 2\n\nLine 3');
});

test('enforces length limits', () => {
  assert.ok(validateContact({ ...valid, name: 'A' }).errors.name);
  assert.ok(validateContact({ ...valid, message: 'short' }).errors.message);
  assert.ok(validateContact({ ...valid, message: 'x'.repeat(5001) }).errors.message);
});

test('flags messages with too many links', () => {
  const spammy = Array.from({ length: 6 }, (_, i) => `https://spam${i}.com`).join(' ');
  assert.ok(validateContact({ ...valid, message: spammy }).errors.message);
});

test('spam detection: honeypot and too-fast submissions', () => {
  assert.equal(isSpam({ ...valid, website: 'http://bot.com', elapsedMs: 10000 }), true);
  assert.equal(isSpam({ ...valid, elapsedMs: 800 }), true);
  assert.equal(isSpam({ ...valid, website: '', elapsedMs: 9000 }), false);
  assert.equal(isSpam(null), true);
});

test('email template contains every required detail and IST date/time', () => {
  const fixedDate = new Date('2026-11-01T10:00:00Z'); // 15:30 IST
  const { date, time } = formatIstDateTime(fixedDate);
  assert.ok(time.includes('IST'));

  const { subject, text, html } = buildContactEmail(
    { ...valid, phone: '+91 9876543210' },
    { date: fixedDate }
  );

  assert.equal(subject, 'New Contact Form Submission - Rahul Sharma: Freelance Web Development Opportunity');
  for (const part of [
    'Amandeep Singh | Portfolio',
    'New Contact Form Submission',
    'Hello Amandeep,',
    'Full Name: Rahul Sharma',
    'Email Address: rahul@gmail.com',
    'Phone Number: +91 9876543210',
    'Subject: Freelance Web Development Opportunity',
    `Submission Date: ${date}`,
    `Submission Time: ${time}`,
    valid.message,
  ]) {
    assert.ok(text.includes(part), `text missing: ${part}`);
  }

  for (const part of [
    'Amandeep Singh | Portfolio',
    'New Contact Form Submission',
    'Rahul Sharma',
    'rahul@gmail.com',
    '+91 9876543210',
    'Freelance Web Development Opportunity',
    date,
    time,
    'Reply to Visitor',
    'mailto:rahul@gmail.com',
  ]) {
    assert.ok(html.includes(part), `html missing: ${part}`);
  }
});

test('email template escapes HTML from visitors', () => {
  const { html } = buildContactEmail({
    ...valid,
    name: '<script>alert(1)</script>',
    message: '<img src=x onerror=alert(1)>',
  });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x'));
  assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});

test('SMTP config parses defaults and explicit environment variables', () => {
  const cfg = getSmtpConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'owner@gmail.com',
    SMTP_PASS: 'abcd efgh ijkl mnop',
    CONTACT_EMAIL: 'inbox@gmail.com',
  });
  assert.equal(cfg.host, 'smtp.gmail.com');
  assert.equal(cfg.port, 465);
  assert.equal(cfg.secure, true);
  assert.equal(cfg.user, 'owner@gmail.com');
  assert.equal(cfg.pass, 'abcdefghijklmnop');
  assert.equal(cfg.receiver, 'inbox@gmail.com');
});

test('sendContactEmail rejects cleanly when SMTP credentials are missing', async () => {
  const prevUser = process.env.SMTP_USER;
  const prevPass = process.env.SMTP_PASS;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  try {
    await assert.rejects(
      () => sendContactEmail(valid),
      /SMTP_USER and SMTP_PASS must be set/
    );
  } finally {
    if (prevUser !== undefined) process.env.SMTP_USER = prevUser;
    if (prevPass !== undefined) process.env.SMTP_PASS = prevPass;
  }
});

test('sendContactEmail uses mocked SMTP transport with fixed backend recipient and Reply-To', async () => {
  const sent = [];
  const prevUser = process.env.SMTP_USER;
  const prevEmail = process.env.CONTACT_EMAIL;
  process.env.SMTP_USER = 'mygmail@gmail.com';
  process.env.CONTACT_EMAIL = 'myinbox@gmail.com';

  try {
    setTransporter({
      async sendMail(mail) {
        sent.push(mail);
        return { accepted: [mail.to], response: '250 2.0.0 OK' };
      },
    });

    const info = await sendContactEmail(valid);
    assert.deepEqual(info.accepted, ['myinbox@gmail.com']);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].from.address, 'mygmail@gmail.com');
    assert.equal(sent[0].to, 'myinbox@gmail.com');
    assert.deepEqual(sent[0].replyTo, { name: valid.name, address: valid.email });

    // Unaccepted SMTP recipient must fail
    setTransporter({
      async sendMail() {
        return { accepted: [], response: '550 Rejected' };
      },
    });
    await assert.rejects(() => sendContactEmail(valid), /did not accept/);
  } finally {
    if (prevUser === undefined) delete process.env.SMTP_USER;
    else process.env.SMTP_USER = prevUser;
    if (prevEmail === undefined) delete process.env.CONTACT_EMAIL;
    else process.env.CONTACT_EMAIL = prevEmail;
  }
});

test('Express API handles health, mocked SMTP delivery, validation, failure, duplicates, and rate limiting', async () => {
  let rejectNext = false;
  let releasePending;
  const pendingPromise = () =>
    new Promise((resolve) => {
      releasePending = resolve;
    });
  let holdNext = false;
  const delivered = [];

  const app = createApp({
    rateLimitOptions: { limit: 4 },
    async sendEmail(data) {
      if (holdNext) {
        await pendingPromise();
      }
      if (rejectNext) {
        throw new Error('SMTP connection failed');
      }
      delivered.push(data);
      return { accepted: ['owner@gmail.com'] };
    },
  });

  await withServer(app, async (baseUrl) => {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.deepEqual(health, { ok: true });

    // Invalid email -> 400
    const badRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...valid, email: 'invalid-email', elapsedMs: 5000 }),
    });
    assert.equal(badRes.status, 400);
    const badBody = await badRes.json();
    assert.equal(badBody.ok, false);
    assert.ok(badBody.errors.email);

    // Concurrent duplicate submission -> 409
    holdNext = true;
    const firstReq = fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...valid, elapsedMs: 5000 }),
    });
    // Yield briefly so first request reaches await sendEmail
    await new Promise((r) => setTimeout(r, 30));
    const dupReq = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...valid, elapsedMs: 5000 }),
    });
    assert.equal(dupReq.status, 409);
    holdNext = false;
    releasePending();
    const firstRes = await firstReq;
    assert.equal(firstRes.status, 200);
    const firstJson = await firstRes.json();
    assert.equal(
      firstJson.message,
      "Message sent successfully! Thank you for reaching out. I'll get back to you soon."
    );
    assert.equal(delivered.length, 1);

    // Failed SMTP delivery -> 502 with safe error message
    rejectNext = true;
    const failRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...valid, elapsedMs: 5000 }),
    });
    assert.equal(failRes.status, 502);
    const failJson = await failRes.json();
    assert.equal(failJson.ok, false);
    assert.equal(failJson.message, 'Unable to send your message. Please try again.');

    // Rate limit (limit=4, 5th request -> 429)
    const rateRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...valid, elapsedMs: 5000 }),
    });
    assert.equal(rateRes.status, 429);
  });
});