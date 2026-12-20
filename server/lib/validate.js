// Input validation, sanitizing and basic spam checks for the contact form.
// No dependencies, so it can be unit-tested on its own.

export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { min: 6, max: 254 },
  phone: { min: 7, max: 30 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 5000 },
};

// Practical email check: local@domain.tld, no spaces or characters that could break headers
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[+\d\s().-]{7,30}$/;

const MAX_LINKS = 5;
const MIN_FILL_TIME_MS = 1000;

// Single-line fields: remove control characters (incl. CR/LF → prevents header injection)
export function cleanLine(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Multi-line message: keep line breaks, drop other control characters
export function cleanMultiline(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFKC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= LIMITS.email.max && EMAIL_RE.test(email);
}

const countLinks = (text) => (text.match(/https?:\/\/|www\./gi) || []).length;

// Bots usually fill the hidden "website" field or submit instantly
export function isSpam(body) {
  if (!body || typeof body !== 'object') return true;
  if (typeof body.website === 'string' && body.website.trim() !== '') return true;
  const elapsed = Number(body.elapsedMs);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_TIME_MS) return true;
  return false;
}

export function validateContact(body = {}) {
  const data = {
    name: cleanLine(body.name),
    email: cleanLine(body.email).toLowerCase(),
    phone: cleanLine(body.phone),
    subject: cleanLine(body.subject),
    message: cleanMultiline(body.message),
  };

  const errors = {};

  const checkLength = (field, label) => {
    const { min, max } = LIMITS[field];
    const len = data[field].length;
    if (len === 0) errors[field] = `${label} is required.`;
    else if (len < min) errors[field] = `${label} must be at least ${min} characters.`;
    else if (len > max) errors[field] = `${label} must be under ${max} characters.`;
  };

  checkLength('name', 'Full name');
  checkLength('subject', 'Subject');
  checkLength('message', 'Message');

  if (!data.email) errors.email = 'Email address is required.';
  else if (!isValidEmail(data.email)) errors.email = 'Please enter a valid email address.';

  if (data.phone && !PHONE_RE.test(data.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!errors.message && countLinks(data.message) > MAX_LINKS) {
    errors.message = 'Please include fewer links in your message.';
  }

  return { data, errors };
}
