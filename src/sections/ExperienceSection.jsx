import {
  Award,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Code2,
  ExternalLink,
  FileText,
  MapPin,
  Users,
} from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import {
  CERTIFICATIONS,
  HACKATHONS,
  INTERNSHIPS,
  SHOW_EMPTY_CERTIFICATIONS,
} from '../data/experience.js';

// Same glass card style as the About and Contact sections
const GLASS =
  'rounded-2xl md:rounded-3xl border border-[#EBE4D3]/10 bg-white/[0.035] backdrop-blur-md shadow-[inset_0_1px_0_rgba(235,228,211,0.06),0_12px_32px_-16px_rgba(0,0,0,0.7)]';
const HOVER =
  'transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#0AAEBB]/40 hover:shadow-[inset_0_1px_0_rgba(235,228,211,0.08),0_18px_40px_-18px_rgba(10,174,187,0.35)] motion-reduce:transition-colors motion-reduce:hover:translate-y-0';

function GroupHeading({ icon: Icon, title, count }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0AAEBB]/10 text-[#0AAEBB]">
        <Icon size={18} aria-hidden="true" />
      </span>
      <h3 className="text-sm font-medium uppercase tracking-[0.25em] text-[#EBE4D3]/70">{title}</h3>
      {count > 0 && (
        <span className="rounded-full bg-[#EBE4D3]/[0.06] px-2.5 py-0.5 text-xs text-[#EBE4D3]/55">{count}</span>
      )}
    </div>
  );
}

function Chip({ icon: Icon, children }) {
  return (
    <li className="inline-flex items-center gap-1 md:gap-1.5 rounded-full bg-[#EBE4D3]/[0.06] px-2 md:px-3 py-0.5 md:py-1 text-[0.64rem] md:text-xs text-[#EBE4D3]/75">
      <Icon size={13} className="h-[11px] w-[11px] md:h-[13px] md:w-[13px] flex-shrink-0 text-[#0AAEBB]" aria-hidden="true" />
      <span className="leading-tight md:leading-4">{children}</span>
    </li>
  );
}

function TypeBadge({ children, variant = 'teal' }) {
  const styles =
    variant === 'teal'
      ? 'bg-[#0AAEBB]/15 text-[#0AAEBB]'
      : 'border border-[#EBE4D3]/25 text-[#EBE4D3]/80';
  return (
    <span className={`rounded-full px-2 md:px-3 py-0.5 md:py-1 text-[0.58rem] md:text-[0.68rem] font-medium uppercase tracking-[0.14em] md:tracking-[0.18em] ${styles}`}>
      {children}
    </span>
  );
}

function Internships() {
  if (INTERNSHIPS.length === 0) return null;

  return (
    <div>
      <GroupHeading icon={Briefcase} title="Internships" count={INTERNSHIPS.length} />
      <ol className="relative mt-4 md:mt-6 grid grid-cols-2 gap-2.5 md:block">
        <span
          className="hidden md:block absolute left-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-[#0AAEBB] via-[#0AAEBB]/40 to-[#EBE4D3]/10"
          aria-hidden="true"
        />
        {INTERNSHIPS.map((item, i) => (
          <FadeIn as="li" key={item.id} delay={i * 0.12} y={20} className="relative md:pl-14 md:pb-5 md:last:pb-0 h-full md:h-auto">
            <span className="hidden md:flex absolute left-0 top-0 h-10 w-10 items-center justify-center rounded-full border border-[#0AAEBB]/50 bg-[#031211] text-[#0AAEBB]">
              <Briefcase size={17} aria-hidden="true" />
            </span>
            <article className={`${GLASS} ${HOVER} flex h-full md:h-auto flex-col rounded-2xl md:rounded-3xl p-3 md:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
                <TypeBadge>Internship {String(i + 1).padStart(2, '0')}</TypeBadge>
                {item.duration && (
                  <span className="inline-flex items-center gap-1 text-[0.64rem] md:text-xs text-[#EBE4D3]/55">
                    <CalendarDays size={13} aria-hidden="true" />
                    {item.duration}
                  </span>
                )}
              </div>
              <h4
                className="mt-2.5 md:mt-4 font-semibold leading-snug text-[#EBE4D3] text-[0.86rem] md:text-[length:clamp(1.1rem,1.6vw,1.35rem)]"
              >
                {item.company}
              </h4>
              <ul className="mt-2 md:mt-3 flex flex-wrap gap-1.5 md:gap-2">
                <Chip icon={Code2}>{item.domain}</Chip>
                <Chip icon={MapPin}>{item.location}</Chip>
              </ul>
              <p className="mt-2.5 md:mt-4 text-[0.73rem] md:text-[0.95rem] font-light leading-snug md:leading-relaxed text-[#EBE4D3]/70">
                {item.focus}
              </p>
              {item.certificateUrl && (
                <a
                  href={item.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 md:mt-4 inline-flex items-center gap-1.5 text-xs md:text-sm font-medium text-[#0AAEBB] hover:text-[#EBE4D3] transition-colors"
                >
                  View certificate <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </article>
          </FadeIn>
        ))}
      </ol>
    </div>
  );
}

function Hackathons() {
  if (HACKATHONS.length === 0) return null;

  return (
    <div>
      <GroupHeading icon={Users} title="Hackathons & Events" count={HACKATHONS.length} />
      <ul className="mt-4 md:mt-6 space-y-3 md:space-y-5">
        {HACKATHONS.map((item, i) => (
          <FadeIn as="li" key={item.id} delay={0.1 + i * 0.1} y={20}>
            <article
              className={`${GLASS} ${HOVER} relative overflow-hidden rounded-2xl md:rounded-3xl p-3.5 md:p-6`}
              style={{
                backgroundImage:
                  'radial-gradient(120% 70% at 100% 0%, rgba(10,174,187,0.10), transparent 60%)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
                <TypeBadge variant="outline">Hackathon</TypeBadge>
                {item.date && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#EBE4D3]/55">
                    <CalendarDays size={13} aria-hidden="true" />
                    {item.date}
                  </span>
                )}
              </div>

              <h4
                className="mt-2.5 md:mt-4 font-semibold leading-snug text-[#EBE4D3] text-[0.95rem] md:text-[length:clamp(1.1rem,1.6vw,1.35rem)]"
              >
                {item.organization}
              </h4>
              <p className="mt-0.5 md:mt-1 text-xs md:text-base font-medium text-[#0AAEBB]">{item.role}</p>

              <ul className="mt-2 md:mt-3 flex flex-wrap gap-1.5 md:gap-2">
                <Chip icon={MapPin}>{item.location}</Chip>
                {item.team && <Chip icon={Users}>Team {item.team}</Chip>}
              </ul>

              <p className="mt-2.5 md:mt-4 text-xs md:text-[0.95rem] font-light leading-relaxed text-[#EBE4D3]/70">
                {item.description}
              </p>

              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0AAEBB] hover:text-[#EBE4D3] transition-colors"
                >
                  Learn more <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </article>
          </FadeIn>
        ))}
      </ul>
    </div>
  );
}

function CertificateCard({ cert, index }) {
  const viewUrl = cert.credentialUrl || cert.file;

  return (
    <FadeIn as="li" delay={index * 0.08} y={20} className="h-full">
      <article className={`${GLASS} ${HOVER} flex h-full flex-col overflow-hidden`}>
        {cert.image && (
          <img
            src={cert.image}
            alt={`${cert.title} certificate`}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover border-b border-[#EBE4D3]/10"
          />
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start gap-3">
            <BadgeCheck size={20} className="mt-0.5 flex-shrink-0 text-[#0AAEBB]" aria-hidden="true" />
            <div className="min-w-0">
              <h4 className="font-semibold leading-snug text-[#EBE4D3]">{cert.title}</h4>
              <p className="mt-1 text-sm text-[#EBE4D3]/60">
                {cert.issuer}
                {cert.date && <span className="text-[#EBE4D3]/40"> · {cert.date}</span>}
              </p>
            </div>
          </div>
          {cert.skills?.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {cert.skills.map((s) => (
                <li key={s} className="rounded-full bg-[#EBE4D3]/[0.06] px-2.5 py-0.5 text-xs text-[#EBE4D3]/70">
                  {s}
                </li>
              ))}
            </ul>
          )}
          {viewUrl && (
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#0AAEBB] hover:text-[#EBE4D3] transition-colors"
            >
              {cert.credentialUrl ? 'Verify credential' : 'View certificate'}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </FadeIn>
  );
}

function Certifications() {
  const hasCerts = CERTIFICATIONS.length > 0;
  if (!hasCerts && !SHOW_EMPTY_CERTIFICATIONS) return null;

  return (
    <div>
      <GroupHeading icon={Award} title="Certifications" count={CERTIFICATIONS.length} />
      {hasCerts ? (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATIONS.map((cert, i) => (
            <CertificateCard key={cert.id || `${cert.title}-${cert.issuer}`} cert={cert} index={i} />
          ))}
        </ul>
      ) : (
        <FadeIn y={16}>
          <div className="mt-3.5 md:mt-6 flex items-center gap-3 md:gap-4 rounded-2xl md:rounded-3xl border border-dashed border-[#EBE4D3]/15 px-4 py-3.5 md:px-6 md:py-5">
            <FileText size={22} className="h-[18px] w-[18px] md:h-[22px] md:w-[22px] flex-shrink-0 text-[#EBE4D3]/35" aria-hidden="true" />
            <p className="text-xs md:text-sm font-light text-[#EBE4D3]/55">
              Certificates will be added here soon.
            </p>
          </div>
        </FadeIn>
      )}
    </div>
  );
}

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative z-20 bg-[#0C0C0C] px-4 md:px-10 py-12 md:py-28 border-t border-[#EBE4D3]/[0.06]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 50% 40% at 20% 15%, rgba(10,174,187,0.07), transparent 70%)',
      }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading — same style as Skills, About and Contact */}
        <div className="text-center lg:text-left">
          <FadeIn y={20}>
            <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.3em] text-xs sm:text-sm">
              My Journey
            </p>
          </FadeIn>
          <FadeIn delay={0.1} y={30}>
            <h2
              className="mt-2 md:mt-3 font-black uppercase leading-[0.95] tracking-tight text-[#EBE4D3]"
              style={{ fontSize: 'clamp(1.75rem, 7.5vw, 104px)' }}
            >
              Experience <span className="text-[#0AAEBB]">&amp; Achievements</span>
            </h2>
          </FadeIn>
        </div>

        <div className="mt-7 md:mt-16 grid gap-7 md:gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Internships />
          </div>
          <div className="lg:col-span-5">
            <Hackathons />
          </div>
        </div>

        <div className="mt-7 md:mt-16">
          <Certifications />
        </div>
      </div>
    </section>
  );
}
