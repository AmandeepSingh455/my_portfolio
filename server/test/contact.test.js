import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanLine, cleanMultiline, isSpam, isValidEmail, validateContact } from '../lib/validate.js';
import { buildContactEmail, escapeHtml } from '../lib/emailTemplate.js';

const valid = {
  name: 'Rahul Sharma',
  email: 'rahul@gmail.com',
  subject: 'Freelance Web Development Opportunity',
  message: 'Hi Amandeep, I visited your portfolio and would like to discuss a website development project with you.',
};

test('accepts a valid submission', () => {
  const { data, errors } = validateContact(valid);
  assert.deepEqual(errors, {});
  assert.equal(data.name, 'Rahul Sharma');
});

test('requires every field', () => {
  const { errors } = validateContact({});
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'message', 'name', 'subject']);
});

test('rejects bad emails, accepts good ones', () => {
  for (const bad of ['rahul', 'rahul@', '@gmail.com', 'rahul@gmail', 'ra hul@gmail.com', 'a@b.c', 'x@y.com\nBcc: z@z.com']) {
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

test('email template contains every required detail', () => {
  const { subject, text, html } = buildContactEmail(valid, { date: new Date('2026-11-01T10:00:00Z') });
  assert.equal(subject, 'New Portfolio Message - Rahul Sharma');
  for (const part of [
    'Hello Amandeep,',
    'Visitor Name: Rahul Sharma',
    'Visitor Email: rahul@gmail.com',
    'Subject: Freelance Web Development Opportunity',
    'Received Through: My Personal Portfolio Website',
    valid.message,
    'reply directly to the visitor',
  ]) {
    assert.ok(text.includes(part), `text missing: ${part}`);
  }
  for (const part of ['Rahul Sharma', 'rahul@gmail.com', 'Freelance Web Development Opportunity', 'My Personal Portfolio Website']) {
    assert.ok(html.includes(part), `html missing: ${part}`);
  }
});

test('email template escapes HTML from visitors', () => {
  const { html } = buildContactEmail({ ...valid, name: '<script>alert(1)</script>', message: '<img src=x onerror=alert(1)>' });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x'));
  assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});
