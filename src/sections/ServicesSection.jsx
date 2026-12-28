import { useRef } from 'react';
import { ArrowRight, Briefcase, Code2, Layers, MonitorSmartphone, Server } from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import { scrollToSection } from '../utils/scroll.js';

// Exactly five services — the availability banner below is separate.
const SERVICES = [
  {
    title: 'Frontend Development',
    description: 'React.js, JavaScript, HTML5, CSS3 and modern UI development.',
    tags: ['React.js', 'JavaScript', 'HTML5', 'CSS3'],
    Icon: Code2,
  },
  {
    title: 'Full-Stack Development',
    description:
      'MERN Stack application development using MongoDB, Express.js, React.js and Node.js.',
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
    Icon: Layers,
  },
  {
    title: 'Backend Development',
    description: 'Node.js, Express.js, REST APIs, MongoDB and server-side development.',
    tags: ['Node.js', 'Express.js', 'REST APIs', 'MongoDB'],
    Icon: Server,
  },
  {
    title: 'Responsive Web Design',
    description:
      'Modern, attractive and mobile-friendly websites that work across all devices.',
    tags: ['Mobile-first', 'Cross-device', 'Modern UI'],
    Icon: MonitorSmartphone,
  },
  {
    title: 'Freelance Web Development',
    description:
      'Custom website development, personal websites, business websites and client projects.',
    tags: ['Personal sites', 'Business sites', 'Client projects'],
    Icon: Briefcase,
  },
];

// Grid placement: 2 columns on mobile with card 5 full-width;
// 2 per row with the last card full-width (tablet); 3 + 2 wider cards (desktop).
const SPANS = [
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-3',
  'col-span-2 lg:col-span-3',
];

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Subtle 3D tilt that follows the cursor; disabled for reduced motion and touch
function TiltCard({ children, className = '' }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-6px)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`service-card group relative h-full ${className}`}
    >
      {children}
    </div>
  );
}

function ServiceCard({ service, index }) {
  const { title, description, tags, Icon } = service;

  return (
    <TiltCard className="flex flex-col rounded-2xl md:rounded-3xl border border-gray-200 bg-[#FAFAFA] p-2.5 md:p-7 shadow-sm">
      {/* Teal glow that fades in on hover */}
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl md:rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(120% 80% at 0% 0%, rgba(10,174,187,0.08), transparent 60%)',
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        <span className="flex h-7 w-7 md:h-12 md:w-12 items-center justify-center rounded-lg md:rounded-2xl border border-[#0AAEBB]/30 bg-[#0AAEBB]/10 text-[#0AAEBB] transition-colors duration-300 group-hover:bg-[#0AAEBB] group-hover:text-[#FFFFFF]">
          <Icon size={22} strokeWidth={1.75} className="h-[15px] w-[15px] md:h-[22px] md:w-[22px]" aria-hidden="true" />
        </span>
        <span className="font-black leading-none text-black/[0.07] transition-colors duration-300 group-hover:text-[#0AAEBB]/40 text-xl md:text-6xl">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3
        className="relative mt-2 md:mt-6 font-semibold leading-tight md:leading-normal text-[#111827] text-[0.84rem] md:text-[length:clamp(1.15rem,1.6vw,1.4rem)]"
      >
        {title}
      </h3>
      <p className="relative mt-1 md:mt-2.5 flex-1 font-light leading-[1.3] md:leading-relaxed text-[#4B5563] text-[0.7rem] md:text-[0.95rem]">
        {description}
      </p>

      <ul className="relative mt-2 md:mt-6 flex flex-wrap gap-[3px] md:gap-2">
        {tags.map((tag) => (
          <li
            key={tag}
            className="rounded-full border border-gray-200 bg-white px-1.5 md:px-3 py-[1px] md:py-1 text-[0.58rem] md:text-xs leading-tight md:leading-4 font-medium text-[#374151]"
          >
            {tag}
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}

function AvailabilityBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-[#0AAEBB]/35 bg-gradient-to-br from-[#0AAEBB]/[0.08] via-[#FAFAFA] to-white p-4 md:p-10 shadow-sm">
      <div className="flex flex-col gap-4 md:gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#0AAEBB]/15 px-2.5 md:px-3 py-0.5 md:py-1 text-[0.65rem] md:text-xs font-medium uppercase tracking-[0.2em] text-[#0AAEBB]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#0AAEBB] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0AAEBB]" />
            </span>
            Available
          </span>
          <h3
            className="mt-2.5 md:mt-4 font-bold leading-tight text-[#111827] text-[1.15rem] md:text-[length:clamp(1.4rem,2.6vw,2.1rem)]"
          >
            Open to Work &amp; <span className="text-[#0AAEBB]">Freelance Opportunities</span>
          </h3>
          <p className="mt-1.5 md:mt-3 font-light leading-relaxed text-[#4B5563] text-xs md:text-base">
            I&apos;m currently open to internships, job opportunities, freelance projects and
            collaborations.
          </p>
        </div>

        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('contact');
          }}
          className="group inline-flex w-full md:w-auto flex-shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#0AAEBB] px-6 md:px-7 py-2.5 md:py-3.5 text-sm md:text-base font-medium text-[#031211] transition-colors duration-200 hover:bg-[#111827] hover:text-[#FFFFFF] md:self-auto"
        >
          Hire Me
          <ArrowRight
            size={18}
            className="transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="relative bg-[#FFFFFF] px-4 md:px-10 pt-12 md:pt-28 pb-4 md:pb-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading — same style as Skills and About */}
        <div className="text-center">
          <FadeIn y={20}>
            <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.3em] text-xs sm:text-sm">
              What I offer
            </p>
          </FadeIn>
          <FadeIn delay={0.1} y={30}>
            <h2
              className="mt-2 md:mt-3 font-black uppercase leading-none tracking-tight text-[#000000]"
              style={{ fontSize: 'clamp(2.15rem, 9vw, 120px)' }}
            >
              My <span className="text-[#0AAEBB]">Services</span>
            </h2>
          </FadeIn>
        </div>

        <ul className="mt-7 md:mt-16 grid grid-cols-2 gap-2.5 md:gap-5 lg:grid-cols-6">
          {SERVICES.map((service, i) => (
            <FadeIn as="li" key={service.title} delay={i * 0.08} y={24} className={SPANS[i]}>
              <ServiceCard service={service} index={i} />
            </FadeIn>
          ))}
        </ul>

        <FadeIn delay={0.1} y={24} className="mt-5 md:mt-10">
          <AvailabilityBanner />
        </FadeIn>
      </div>
    </section>
  );
}
