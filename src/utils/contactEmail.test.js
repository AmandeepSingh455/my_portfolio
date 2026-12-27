import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEmailJsTemplateParams,
  formatIstSubmissionTime,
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

test('maps form fields to exact EmailJS template variables', () => {
  const fixedDate = new Date('2026-12-27T10:00:00Z');
  const params = buildEmailJsTemplateParams(sampleValues, fixedDate);
  assert.deepEqual(Object.keys(params).sort(), ['email', 'message', 'name', 'time', 'title']);
  assert.equal(params.name, 'Rahul Sharma');
  assert.equal(params.email, 'rahul@gmail.com');
  assert.equal(params.title, 'Portfolio Inquiry');
  assert.equal(params.message, 'Hello Amandeep, I would like to discuss a project.');
  assert.equal(params.time, formatIstSubmissionTime(fixedDate));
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

test('triggers only the Contact Us template once when autoReplyTemplateId is unset or identical', async () => {
  const calls = [];
  const res = await sendContactViaEmailJs({
    values: sampleValues,
    env: {
      VITE_EMAILJS_SERVICE_ID: 'svc_123',
      VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
      VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
    },
    date: new Date('2026-12-27T10:00:00Z'),
    async sendFn(serviceId, templateId, templateParams, options) {
      calls.push({ serviceId, templateId, templateParams, options });
      return { status: 200, text: 'OK' };
    },
  });

  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].serviceId, 'svc_123');
  assert.equal(calls[0].templateId, 'tpl_contact');
  assert.deepEqual(calls[0].options, { publicKey: 'pub_xyz' });
  assert.equal(calls[0].templateParams.title, 'Portfolio Inquiry');
  assert.equal(calls[0].templateParams.name, 'Rahul Sharma');
  assert.equal(calls[0].templateParams.email, 'rahul@gmail.com');

  const sameIdCalls = [];
  await sendContactViaEmailJs({
    values: sampleValues,
    env: {
      VITE_EMAILJS_SERVICE_ID: 'svc_123',
      VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
      VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
      VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID: 'tpl_contact',
    },
    async sendFn(serviceId, templateId) {
      sameIdCalls.push({ serviceId, templateId });
      return { status: 200, text: 'OK' };
    },
  });
  assert.equal(sameIdCalls.length, 1);
});

test('triggers optional Auto-Reply once after Contact Us succeeds when configured distinctly', async () => {
  const calls = [];
  const res = await sendContactViaEmailJs({
    values: sampleValues,
    env: {
      VITE_EMAILJS_SERVICE_ID: 'svc_123',
      VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
      VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
      VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID: 'tpl_autoreply',
    },
    date: new Date('2026-12-27T10:00:00Z'),
    async sendFn(serviceId, templateId, templateParams, options) {
      calls.push({ serviceId, templateId, templateParams, options });
      return { status: 200, text: 'OK' };
    },
  });

  assert.equal(res.status, 200);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].templateId, 'tpl_contact');
  assert.equal(calls[1].templateId, 'tpl_autoreply');
  assert.equal(calls[1].templateParams.email, 'rahul@gmail.com');
});

test('does not fail primary submission if optional Auto-Reply fails after Contact Us succeeds', async () => {
  const calls = [];
  const res = await sendContactViaEmailJs({
    values: sampleValues,
    env: {
      VITE_EMAILJS_SERVICE_ID: 'svc_123',
      VITE_EMAILJS_TEMPLATE_ID: 'tpl_contact',
      VITE_EMAILJS_PUBLIC_KEY: 'pub_xyz',
      VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID: 'tpl_autoreply',
    },
    async sendFn(_s, templateId) {
      calls.push(templateId);
      if (templateId === 'tpl_autoreply') {
        throw { status: 400, text: 'Auto-reply error' };
      }
      return { status: 200, text: 'OK' };
    },
  });

  assert.equal(res.status, 200);
  assert.deepEqual(calls, ['tpl_contact', 'tpl_autoreply']);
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
