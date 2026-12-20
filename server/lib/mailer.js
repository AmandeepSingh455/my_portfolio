import nodemailer from 'nodemailer';
import { buildContactEmail } from './emailTemplate.js';

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const user = process.env.SMTP_USER;
  // Gmail shows app passwords with spaces — strip them
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be set in server/.env');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

// Checks the SMTP login at startup so misconfiguration shows up immediately
export async function verifyMailer() {
  await getTransporter().verify();
}

export async function sendContactEmail(data) {
  const receiver = process.env.CONTACT_RECEIVER || 'deepamann455@gmail.com';
  const { subject, text, html } = buildContactEmail(data);

  const info = await getTransporter().sendMail({
    // Gmail requires the From address to be the authenticated account
    from: { name: 'Portfolio Contact Form', address: process.env.SMTP_USER },
    to: receiver,
    replyTo: { name: data.name, address: data.email },
    subject,
    text,
    html,
  });

  // Make sure the server actually accepted the recipient
  if (!info.accepted || info.accepted.length === 0) {
    throw new Error(`Mail server did not accept the message: ${info.response || 'no response'}`);
  }
  return info;
}
