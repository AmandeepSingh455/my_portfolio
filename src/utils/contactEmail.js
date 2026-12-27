/**
 * Formats submission date and time in Indian Standard Time (IST).
 */
export function formatIstSubmissionTime(date = new Date()) {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
    return `${formatted} IST`;
  } catch {
    return `${date.toISOString()} UTC`;
  }
}

/**
 * Reads and validates EmailJS public configuration from Vite env variables.
 */
export function getEmailJsConfig(env = {}) {
  const serviceId = String(env.VITE_EMAILJS_SERVICE_ID || '').trim();
  const templateId = String(env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
  const publicKey = String(env.VITE_EMAILJS_PUBLIC_KEY || '').trim();
  const autoReplyTemplateId = String(
    env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID || ''
  ).trim();

  const missing = [];
  if (!serviceId) missing.push('VITE_EMAILJS_SERVICE_ID');
  if (!templateId) missing.push('VITE_EMAILJS_TEMPLATE_ID');
  if (!publicKey) missing.push('VITE_EMAILJS_PUBLIC_KEY');

  return {
    serviceId,
    templateId,
    publicKey,
    autoReplyTemplateId,
    missing,
    isConfigured: missing.length === 0,
  };
}

/**
 * Maps Contact Form values to the EmailJS Contact Us template variables.
 */
export function buildEmailJsTemplateParams(values, date = new Date()) {
  return {
    name: String(values.name || '').trim(),
    email: String(values.email || '').trim(),
    title: String(values.subject || '').trim(),
    message: String(values.message || '').trim(),
    time: formatIstSubmissionTime(date),
  };
}

/**
 * Sends the Contact Us template once. If VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID is
 * explicitly configured (and distinct from the main template), sends one
 * Auto-Reply email after main delivery succeeds.
 */
export async function sendContactViaEmailJs({
  values,
  env = {},
  sendFn,
  date = new Date(),
}) {
  const config = getEmailJsConfig(env);
  if (!config.isConfigured) {
    const err = new Error('EmailJS configuration is missing.');
    err.code = 'EMAILJS_NOT_CONFIGURED';
    err.missing = config.missing;
    throw err;
  }

  if (typeof sendFn !== 'function') {
    throw new Error('EmailJS send function is required.');
  }

  const templateParams = buildEmailJsTemplateParams(values, date);
  const response = await sendFn(
    config.serviceId,
    config.templateId,
    templateParams,
    { publicKey: config.publicKey }
  );

  if (!response || (typeof response.status === 'number' && response.status >= 400)) {
    const err = new Error('EmailJS did not confirm email delivery.');
    err.code = 'EMAILJS_DELIVERY_FAILED';
    throw err;
  }

  if (
    config.autoReplyTemplateId &&
    config.autoReplyTemplateId !== config.templateId
  ) {
    try {
      const autoReplyResponse = await sendFn(
        config.serviceId,
        config.autoReplyTemplateId,
        templateParams,
        { publicKey: config.publicKey }
      );
      if (
        !autoReplyResponse ||
        (typeof autoReplyResponse.status === 'number' &&
          autoReplyResponse.status >= 400)
      ) {
        console.error(
          '[contact] EmailJS auto-reply was not accepted:',
          autoReplyResponse?.status ?? '',
          autoReplyResponse?.text || ''
        );
      }
    } catch (autoReplyErr) {
      console.error(
        '[contact] EmailJS auto-reply failed:',
        autoReplyErr?.status ?? '',
        autoReplyErr?.text || autoReplyErr?.message || 'Unknown error'
      );
    }
  }

  return response;
}
