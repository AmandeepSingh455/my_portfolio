import nodemailer from 'nodemailer';
import { buildContactEmail } from './emailTemplate.js';

let cachedTransporter;
let cachedSignature;
let injectedTransporter = null;

/**
 * Reads SMTP configuration from environment variables without logging secrets.
 */
export function getSmtpConfig(env = process.env) {
  const host = (env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(env.SMTP_PORT || 465);
  const secure =
    env.SMTP_SECURE !== undefined && env.SMTP_SECURE !== ''
      ? env.SMTP_SECURE.trim().toLowerCase() === 'true'
      : port === 465;
  const user = (env.SMTP_USER || '').trim();
  // Gmail shows app passwords with spaces — strip them
  const pass = (env.SMTP_PASS || '').replace(/\s+/g, '');
  const receiver = (env.CONTACT_EMAIL || env.CONTACT_RECEIVER || user).trim();

  return { host, port, secure, user, pass, receiver };
}

/**
 * Overrides the Nodemailer transporter (for mocked testing).
 */
export function setTransporter(customTransporter) {
  injectedTransporter = customTransporter;
}

/**
 * Clears cached and injected transporters.
 */
export function resetTransporter() {
  cachedTransporter = undefined;
  cachedSignature = undefined;
  injectedTransporter = null;
}

function getTransporter(config = getSmtpConfig()) {
  if (injectedTransporter) return injectedTransporter;

  if (!config.user || !config.pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be set in server/.env');
  }
  if (!Number.isInteger(config.port) || config.port <= 0) {
    throw new Error('SMTP_PORT must be a valid positive port number');
  }

  const signature = `${config.host}:${config.port}:${config.secure}:${config.user}:${config.pass}`;
  if (cachedTransporter && cachedSignature === signature) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  cachedSignature = signature;
  return cachedTransporter;
}

// Checks the SMTP login at startup so misconfiguration shows up immediately
export async function verifyMailer() {
  const config = getSmtpConfig();
  await getTransporter(config).verify();
}

export async function sendContactEmail(data, { transporter: customTransporter } = {}) {
  const config = getSmtpConfig();
  const activeTransporter = customTransporter || getTransporter(config);

  // When running with an injected mock in tests, allow a fallback sender/receiver
  const senderAddress = config.user || (customTransporter || injectedTransporter ? 'sender@example.com' : '');
  const receiver = config.receiver || senderAddress;

  if (!senderAddress || !receiver) {
    throw new Error('SMTP_USER and CONTACT_EMAIL must be configured in server/.env');
  }

  const { subject, text, html } = buildContactEmail(data);

  const info = await activeTransporter.sendMail({
    // Gmail requires the From address to be the authenticated account
    from: { name: 'Amandeep Singh | Portfolio', address: senderAddress },
    to: receiver,
    replyTo: { name: data.name, address: data.email },
    subject,
    text,
    html,
  });

  // Make sure the SMTP server actually accepted the recipient
  if (!info.accepted || info.accepted.length === 0) {
    throw new Error(`Mail server did not accept the message: ${info.response || 'no response'}`);
  }
  return info;
}
