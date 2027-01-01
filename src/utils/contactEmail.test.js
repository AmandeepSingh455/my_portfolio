import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEmailJsTemplateParams,
  formatIstSubmissionTime,
  generateEnquiryId,
  getEmailJsConfig,
  sendContactViaEmailJs,
} from './contactEmail.js';

const sampleValues = {
  name: '  Rahul Sharma  ',
  email: '  rahul@gmail.com ',
  subject: ' Portfolio Inquiry ',
  message: ' Hello Amandeep, I would like to discuss a project. ',
};

test('formats submission time in Indian Standard Time (IST)', () => {
  const fixedDate = new Date('2026-12-27T10:00:00Z'); // 15:30 IST
  const formatted = formatIstSubmissionTime(fixedDate);
  assert.ok(formatted.endsWith('IST'), formatted);
  assert.ok(formatted.includes('27'), formatted);
  assert.ok(formatted.includes('2026'), formatted);
  assert.ok(formatted.includes('3:30') || formatted.includes('03:30'), formatted);
});

test('generates unique enquiry IDs matching ENQ-YYYY-XXXXXXXX using IST year', () => {
  const istNewYear = new Date('2026-12-31T19:30:00Z'); // 2027-01-01 01:00 IST
  const idA = generateEnquiryId(istNewYear);
  const idB = generateEnquiryId(istNewYear);

  assert.match(idA, /^ENQ-2027-[0-9A-F]{8}$/);
  assert.match(idB, /^ENQ-2027-[0-9A-F]{8}$/);
  assert.notEqual(idA, idB);
});

test('maps form fields to exact EmailJS template variables and subject fallback', () => {
  const fixedDate = new Date('2027-01-02T10:00:00Z');
  const params = buildEmailJsTemplateParams(sampleValues, fixedDate);
  assert.deepEqual(
    Object.keys(params).sort(),
    ['email', 'enquiry_id', 'message', 'name', 'subject', 'time', 'title']
  );
  assert.match(params.enquiry_id, /^ENQ-2027-[0-9A-F]{8}$/);
  assert.equal(params.name, 'Rahul Sharma');
  assert.equal(params.email, 'rahul@gmail.com');
  assert.equal(params.title, 'Portfolio Inquiry');
  assert.equal(params.subject, 'Portfolio Inquiry');
  assert.equal(params.message, 'Hello Amandeep, I would like to discuss a project.');
  assert.equal(params.time, formatIstSubmissionTime(fixedDate));

  const fallbackParams = buildEmailJsTemplateParams(
    { ...sampleValues, subject: '   ' },
    fixedDate
  );
  assert.equal(fallbackParams.title, 'General Enquiry');
  assert.equal(fallbackParams.subject, 'General Enquiry');
});

test('detects missing EmailJS environment variables cleanly', () => {
  const empty = getEmailJsConfig({});
  assert.equal(empty.isConfigured, false);
  assert.deepEqual(empty.missing, [
    'VITE_EMAILJS_SERVICE_ID',
    'VITE_EMAILJS_TEMPLATE_ID',
    'VITE_EMAILJS_PUBLIC_KEY',
  ]);

  const partial = getEmailJsConfig({
    VITE_EMAILJS_SERVICE_ID: 'svc_123',
    VITE_EMAILJS_TEMPLATE_ID: '  ',
    VITE_EMAILJS_PUBLIC_KEY: 'pub_abc',
  });
  assert.equal(partial.isConfigured, false);
  assert.deepEqual(partial.missing, ['VITE_EMAILJS_TEMPLATE_ID']);
});

test('triggers only Contact Us once per mocked submission with unique enquiry_id and subject', async () => {
  const calls = [];
  const env = {
    VITE_EMAILJS_SERVICE_ID: 'svc_123',
    VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
    VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
  };
  const sendFn = async (serviceId, templateId, templateParams, options) => {
    calls.push({ serviceId, templateId, templateParams, options });
    return { status: 200, text: 'OK' };
  };

  const res1 = await sendContactViaEmailJs({
    values: sampleValues,
    env,
    date: new Date('2027-01-02T10:00:00Z'),
    sendFn,
  });
  const res2 = await sendContactViaEmailJs({
    values: { ...sampleValues, subject: 'Full-Stack Role' },
    env,
    date: new Date('2027-01-02T10:05:00Z'),
    sendFn,
  });

  assert.equal(res1.status, 200);
  assert.equal(res2.status, 200);
  assert.equal(calls.length, 2);

  assert.equal(calls[0].serviceId, 'svc_123');
  assert.equal(calls[0].templateId, 'tpl_contact');
  assert.deepEqual(calls[0].options, { publicKey: 'pub_xyz' });
  assert.deepEqual(
    Object.keys(calls[0].templateParams).sort(),
    ['email', 'enquiry_id', 'message', 'name', 'subject', 'time', 'title']
  );
  assert.match(calls[0].templateParams.enquiry_id, /^ENQ-2027-[0-9A-F]{8}$/);
  assert.equal(calls[0].templateParams.name, 'Rahul Sharma');
  assert.equal(calls[0].templateParams.email, 'rahul@gmail.com');
  assert.equal(calls[0].templateParams.title, 'Portfolio Inquiry');
  assert.equal(calls[0].templateParams.subject, 'Portfolio Inquiry');
  assert.ok(calls[0].templateParams.time.endsWith('IST'));
  assert.equal(
    calls[0].templateParams.message,
    'Hello Amandeep, I would like to discuss a project.'
  );

  assert.match(calls[1].templateParams.enquiry_id, /^ENQ-2027-[0-9A-F]{8}$/);
  assert.equal(calls[1].templateParams.title, 'Full-Stack Role');
  assert.equal(calls[1].templateParams.subject, 'Full-Stack Role');
  assert.notEqual(calls[0].templateParams.enquiry_id, calls[1].templateParams.enquiry_id);
});

test('rejects missing config and failed EmailJS delivery without faking success', async () => {
  let called = false;
  await assert.rejects(
    () =>
      sendContactViaEmailJs({
        values: sampleValues,
        env: { VITE_EMAILJS_SERVICE_ID: '', VITE_EMAILJS_TEMPLATE_ID: '', VITE_EMAILJS_PUBLIC_KEY: '' },
        async sendFn() {
          called = true;
          return { status: 200, text: 'OK' };
        },
      }),
    (err) => err.code === 'EMAILJS_NOT_CONFIGURED'
  );
  assert.equal(called, false);

  await assert.rejects(
    () =>
      sendContactViaEmailJs({
        values: sampleValues,
        env: {
          VITE_EMAILJS_SERVICE_ID: 'svc_123',
          VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
          VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
        },
        async sendFn() {
          return { status: 400, text: 'Bad Request' };
        },
      }),
    (err) => err.code === 'EMAILJS_DELIVERY_FAILED'
  );
});
