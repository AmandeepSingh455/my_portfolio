/**
 * Generates a unique enquiry ID for each submission (e.g., ENQ-2027-A8F32B91).
 */
export function generateEnquiryId(date = new Date()) {
  let year;
  try {
    year = new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    year = String(date.getUTCFullYear());
  }

  let hex = '';
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(4);
    cryptoObj.getRandomValues(bytes);
    hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } else {
    hex = Math.floor(Math.random() * 0x100000000)
      .toString(16)
      .padStart(8, '0')
      .toUpperCase();
  }

  return `ENQ-${year}-${hex}`;
}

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

  const missing = [];
  if (!serviceId) missing.push('VITE_EMAILJS_SERVICE_ID');
  if (!templateId) missing.push('VITE_EMAILJS_TEMPLATE_ID');
  if (!publicKey) missing.push('VITE_EMAILJS_PUBLIC_KEY');

  return {
    serviceId,
    templateId,
    publicKey,
    missing,
    isConfigured: missing.length === 0,
  };
}

/**
 * Maps Contact Form values to the EmailJS Contact Us template variables.
 */
export function buildEmailJsTemplateParams(
  values = {},
  date = new Date(),
  enquiryId = generateEnquiryId(date)
) {
  const subject = String(values.subject || '').trim() || 'General Enquiry';
  return {
    name: String(values.name || '').trim(),
    email: String(values.email || '').trim(),
    title: subject,
    subject,
    message: String(values.message || '').trim(),
    time: formatIstSubmissionTime(date),
    enquiry_id: String(enquiryId || '').trim() || generateEnquiryId(date),
  };
}

/**
 * Sends the Contact Us template once; EmailJS handles the linked Auto-Reply.
 */
export async function sendContactViaEmailJs({
  values,
  env = {},
  sendFn,
  date = new Date(),
  enquiryId,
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

  const templateParams = buildEmailJsTemplateParams(values, date, enquiryId);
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

  return response;
}
