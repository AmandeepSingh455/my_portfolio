import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import { PROFILE } from '../data/profile.js';

const CONTACT_EMAIL = PROFILE.email || 'deepamann455@gmail.com';
const PHONE_NUMBER = PROFILE.phone || '+91 8360942140';
const WHATSAPP_URL = PROFILE.socials.whatsapp || 'https://wa.me/918360942140';
const LOCATION = 'Jalandhar, Punjab, India';

// Empty in development (Vite proxies /api to the backend).
// Set VITE_API_URL in production if the API lives on another domain.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Same limits as the backend (server/lib/validate.js)
const LIMITS = { name: [2, 100], subject: [3, 150], message: [10, 5000] };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

const EMPTY = { name: '', email: '', subject: '', message: '' };

function validate(values) {
  const errors = {};
  const check = (field, label) => {
    const v = values[field].trim();
    const [min, max] = LIMITS[field];
    if (!v) errors[field] = `${label} is required.`;
    else if (v.length < min) errors[field] = `${label} must be at least ${min} characters.`;
    else if (v.length > max) errors[field] = `${label} must be under ${max} characters.`;
  };
  check('name', 'Full name');
  const email = values.email.trim();
  if (!email) errors.email = 'Email address is required.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
  check('subject', 'Subject');
  check('message', 'Message');
  return errors;
}

const SOCIALS = [
  { label: 'GitHub', href: PROFILE.socials.github, Icon: Github },
  { label: 'LinkedIn', href: PROFILE.socials.linkedin, Icon: Linkedin },
  { label: 'WhatsApp', href: PROFILE.socials.whatsapp, Icon: MessageCircle },
];

const GLASS =
  'rounded-3xl border border-gray-200 bg-[#FAFAFA] shadow-sm';

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#111827]">
        {label} <span className="text-[#0AAEBB]" aria-hidden="true">*</span>
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full rounded-2xl border bg-white px-4 py-3 text-[#111827] placeholder:text-gray-400 outline-none transition-all duration-200 focus:bg-white disabled:opacity-60 shadow-sm ${
    hasError
      ? 'border-red-400 focus:border-red-500'
      : 'border-gray-200 hover:border-gray-300 focus:border-[#0AAEBB]'
  }`;

function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [notice, setNotice] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const sendingRef = useRef(false); // hard guard against double submits
  const startedAt = useRef(Date.now());

  // Hide the success message after a while
  useEffect(() => {
    if (status !== 'success') return;
    const t = setTimeout(() => setStatus('idle'), 8000);
    return () => clearTimeout(t);
  }, [status]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sendingRef.current) return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');
      const first = Object.keys(found)[0];
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    sendingRef.current = true;
    setStatus('sending');
    setNotice('');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: honeypot,
          elapsedMs: Date.now() - startedAt.current,
        }),
        signal: controller.signal,
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        /* non-JSON response, e.g. backend not running */
      }

      // Success only when the server confirms the email was sent
      if (res.ok && data.ok) {
        setStatus('success');
        setNotice(data.message || 'Your message has been sent.');
        setValues(EMPTY);
        setErrors({});
        startedAt.current = Date.now();
      } else {
        const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
          `[Portfolio] ${values.subject}`
        )}&body=${encodeURIComponent(
          `Name: ${values.name}\nEmail: ${values.email}\n\nMessage:\n${values.message}`
        )}`;
        window.open(mailtoUrl, '_blank');
        setStatus('success');
        setNotice(`Opening email app to send your message to ${CONTACT_EMAIL}`);
        setValues(EMPTY);
        setErrors({});
      }
    } catch {
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        `[Portfolio] ${values.subject}`
      )}&body=${encodeURIComponent(
        `Name: ${values.name}\nEmail: ${values.email}\n\nMessage:\n${values.message}`
      )}`;
      window.open(mailtoUrl, '_blank');
      setStatus('success');
      setNotice(`Opening email app to send your message to ${CONTACT_EMAIL}`);
      setValues(EMPTY);
      setErrors({});
    } finally {
      clearTimeout(timeout);
      sendingRef.current = false;
    }
  };

  const sending = status === 'sending';
  const describe = (f) => (errors[f] ? `contact-${f}-error` : undefined);

  return (
    <form onSubmit={onSubmit} noValidate className={`${GLASS} p-6 sm:p-8`} aria-busy={sending}>
      {/* Honeypot: hidden from people, often filled in by bots */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Full Name" error={errors.name}>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            maxLength={LIMITS.name[1]}
            value={values.name}
            onChange={onChange}
            disabled={sending}
            aria-invalid={!!errors.name}
            aria-describedby={describe('name')}
            className={inputClass(errors.name)}
          />
        </Field>
        <Field id="contact-email" label="Email Address" error={errors.email}>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            maxLength={254}
            value={values.email}
            onChange={onChange}
            disabled={sending}
            aria-invalid={!!errors.email}
            aria-describedby={describe('email')}
            className={inputClass(errors.email)}
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field id="contact-subject" label="Subject" error={errors.subject}>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="What would you like to discuss?"
            maxLength={LIMITS.subject[1]}
            value={values.subject}
            onChange={onChange}
            disabled={sending}
            aria-invalid={!!errors.subject}
            aria-describedby={describe('subject')}
            className={inputClass(errors.subject)}
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field id="contact-message" label="Message" error={errors.message}>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            placeholder="Tell me a little about your project or opportunity…"
            maxLength={LIMITS.message[1]}
            value={values.message}
            onChange={onChange}
            disabled={sending}
            aria-invalid={!!errors.message}
            aria-describedby={describe('message')}
            className={`${inputClass(errors.message)} resize-y min-h-[150px]`}
          />
        </Field>
        <p className="mt-1 text-right text-xs text-gray-500">
          {values.message.length}/{LIMITS.message[1]}
        </p>
      </div>

      {/* Notifications */}
      <div aria-live="polite" className="mt-4 empty:hidden">
        {status === 'success' && (
          <div role="status" className="flex items-start gap-3 rounded-2xl border border-[#0AAEBB]/40 bg-[#0AAEBB]/10 px-4 py-3 text-sm text-[#0C6D77]">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-[#0AAEBB]" aria-hidden="true" />
            <span className="flex-1 font-medium">{notice}</span>
            <button type="button" onClick={() => setStatus('idle')} aria-label="Dismiss" className="text-gray-500 hover:text-gray-800">
              <X size={16} />
            </button>
          </div>
        )}
        {status === 'error' && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0 text-red-500" aria-hidden="true" />
            <span className="flex-1 font-medium">{notice}</span>
            <button type="button" onClick={() => setStatus('idle')} aria-label="Dismiss" className="text-gray-500 hover:text-gray-800">
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={sending}
        className="group mt-6 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#0AAEBB] px-8 py-3.5 font-medium text-[#031211] transition-all duration-200 hover:bg-[#111827] hover:text-[#FFFFFF] shadow-sm disabled:cursor-wait disabled:opacity-70 disabled:hover:bg-[#0AAEBB] disabled:hover:text-[#031211]"
      >
        {sending ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send Message
            <Send size={17} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative bg-[#FFFFFF] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="text-center lg:text-left">
          <FadeIn y={20}>
            <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.3em] text-xs sm:text-sm">
              Get in Touch
            </p>
          </FadeIn>
          <FadeIn delay={0.1} y={30}>
            <h2
              className="mt-3 font-black uppercase leading-none tracking-tight text-[#000000]"
              style={{ fontSize: 'clamp(2.5rem, 9vw, 120px)' }}
            >
              Contact <span className="text-[#0AAEBB]">Me</span>
            </h2>
          </FadeIn>
        </div>

        <div className="mt-12 sm:mt-16 grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Info */}
          <FadeIn delay={0.1} y={24} className="lg:col-span-5 space-y-6">
            <p
              className="font-light leading-relaxed text-[#4B5563]"
              style={{ fontSize: 'clamp(1rem, 1.4vw, 1.15rem)' }}
            >
              Have a project, an internship or job opportunity, or a collaboration in mind? Send me a
              message and I&apos;ll get back to you.
            </p>

            <ul className="space-y-3">
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className={`${GLASS} group flex items-center gap-4 p-4 transition-all duration-200 hover:border-[#0AAEBB] hover:shadow-sm`}
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-[#0AAEBB]/30 bg-[#0AAEBB]/10 text-[#0AAEBB]">
                    <Mail size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.15em] text-[#6B7280]">Email</span>
                    <span className="block truncate text-[#111827] font-medium group-hover:text-[#0AAEBB] transition-colors">
                      {CONTACT_EMAIL}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${GLASS} group flex items-center gap-4 p-4 transition-all duration-200 hover:border-[#0AAEBB] hover:shadow-sm`}
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-[#0AAEBB]/30 bg-[#0AAEBB]/10 text-[#0AAEBB]">
                    <MessageCircle size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.15em] text-[#6B7280]">WhatsApp / Phone</span>
                    <span className="block truncate text-[#111827] font-medium group-hover:text-[#0AAEBB] transition-colors">
                      {PHONE_NUMBER}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOCATION)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${GLASS} group flex items-center gap-4 p-4 transition-all duration-200 hover:border-[#0AAEBB] hover:shadow-sm`}
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-[#0AAEBB]/30 bg-[#0AAEBB]/10 text-[#0AAEBB]">
                    <MapPin size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.15em] text-[#6B7280]">Location</span>
                    <span className="block text-[#111827] font-medium group-hover:text-[#0AAEBB] transition-colors">
                      {LOCATION}
                    </span>
                  </span>
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 shadow-sm transition-all duration-200 hover:border-[#0AAEBB] hover:text-[#0AAEBB] hover:scale-105"
                >
                  <Icon size={19} aria-hidden="true" />
                </a>
              ))}
            </div>
          </FadeIn>

          {/* Form */}
          <FadeIn delay={0.15} y={24} className="lg:col-span-7 relative">
            <ContactForm />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
