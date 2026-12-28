import {
  Award,
  BookMarked,
  CalendarDays,
  Code2,
  GraduationCap,
  Landmark,
  MapPin,
  Sparkles,
  Binary,
  TrendingUp,
  User,
} from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import {
  ACADEMIC_HIGHLIGHTS,
  EDUCATION,
  INTERESTS,
  PERSONAL_INFO,
} from '../data/about.js';

const INFO_ICONS = {
  name: User,
  degree: GraduationCap,
  university: Landmark,
  duration: CalendarDays,
  year: BookMarked,
  cgpa: TrendingUp,
  location: MapPin,
};

const INTEREST_ICONS = { mern: Code2, aiml: Sparkles, dsa: Binary };

// Shared glass card look, reused across this section
const GLASS =
  'rounded-3xl border border-[#EBE4D3]/10 bg-white/[0.035] backdrop-blur-md shadow-[inset_0_1px_0_rgba(235,228,211,0.06),0_12px_32px_-16px_rgba(0,0,0,0.7)]';

function Hl({ children }) {
  return <span className="font-medium text-[#EBE4D3]">{children}</span>;
}

function Accent({ children }) {
  return <span className="font-medium text-[#0AAEBB]">{children}</span>;
}

function SubHeading({ icon: Icon, children }) {
  return (
    <h3 className="flex items-center gap-2.5 text-xs sm:text-sm font-medium uppercase tracking-[0.25em] text-[#EBE4D3]/60">
      <Icon size={16} className="text-[#0AAEBB]" aria-hidden="true" />
      {children}
    </h3>
  );
}

function Introduction() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <p
        className="font-light leading-snug text-[#EBE4D3]"
        style={{ fontSize: 'clamp(1.25rem, 2.2vw, 1.75rem)' }}
      >
        Hi, I&apos;m <span className="font-semibold">Amandeep Singh</span>, a passionate{' '}
        <Accent>Computer Science Engineering</Accent> student and aspiring{' '}
        <Accent>Full-Stack Developer</Accent>.
      </p>
      <div
        className="space-y-4 font-light leading-relaxed text-[#EBE4D3]/70"
        style={{ fontSize: 'clamp(0.95rem, 1.2vw, 1.075rem)' }}
      >
        <p>
          I am currently pursuing my <Hl>Bachelor of Technology (B.Tech)</Hl> in Computer Science
          and Engineering at <Hl>DAV University</Hl>, where I am continuously developing my
          technical knowledge and problem-solving skills.
        </p>
        <p>
          I have completed learning the <Accent>MERN Stack</Accent> and enjoy building modern,
          responsive web applications. Alongside web development, I am exploring{' '}
          <Hl>Artificial Intelligence</Hl> and <Hl>Machine Learning</Hl> and consistently
          practicing <Hl>Data Structures and Algorithms</Hl> using C++ and Java.
        </p>
        <p>
          I believe in continuous learning, practical implementation, and building meaningful
          projects that solve real-world problems.
        </p>
      </div>
    </div>
  );
}

function ProfileCard() {
  return (
    <div className={`${GLASS} p-4 sm:p-6`}>
      <SubHeading icon={User}>Profile</SubHeading>
      <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {PERSONAL_INFO.map(({ key, label, value, highlight }) => {
          const Icon = INFO_ICONS[key];
          const wide = key === 'degree';
          return (
            <div key={key} className={`flex gap-3 ${wide ? 'sm:col-span-2' : ''}`}>
              <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#0AAEBB]/10">
                <Icon size={17} className="text-[#0AAEBB]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[0.7rem] uppercase tracking-[0.15em] text-[#EBE4D3]/45">{label}</dt>
                <dd
                  className={`mt-0.5 ${
                    highlight ? 'text-xl font-semibold text-[#0AAEBB]' : 'text-[0.95rem] text-[#EBE4D3]'
                  }`}
                >
                  {value}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function Interests() {
  return (
    <div>
      <SubHeading icon={Sparkles}>Interests &amp; Direction</SubHeading>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {INTERESTS.map(({ key, title, detail, status }, i) => {
          const Icon = INTEREST_ICONS[key];
          return (
            <FadeIn as="li" key={key} delay={i * 0.08} y={16} className={`${GLASS} p-4 sm:p-5`}>
              <div className="flex items-center justify-between">
                <Icon size={20} className="text-[#0AAEBB]" aria-hidden="true" />
                <span className="rounded-full border border-[#0AAEBB]/30 px-2.5 py-0.5 text-[0.65rem] uppercase tracking-[0.15em] text-[#0AAEBB]">
                  {status}
                </span>
              </div>
              <h4 className="mt-3 font-medium text-[#EBE4D3] leading-snug">{title}</h4>
              <p className="mt-1.5 text-sm font-light leading-relaxed text-[#EBE4D3]/60">{detail}</p>
            </FadeIn>
          );
        })}
      </ul>
    </div>
  );
}

function AcademicHighlights() {
  return (
    <div>
      <SubHeading icon={Award}>Academic Highlights</SubHeading>
      <div className="mt-5 grid grid-cols-1 min-[360px]:grid-cols-3 gap-2.5 sm:gap-3">
        {ACADEMIC_HIGHLIGHTS.map(({ label, value, sub }, i) => (
          <div
            key={label}
            className={`${GLASS} px-2.5 py-3.5 sm:p-5 text-center ${
              i === 0 ? 'border-[#0AAEBB]/35 bg-[#0AAEBB]/[0.07]' : ''
            }`}
          >
            <div
              className="font-bold leading-none text-[#0AAEBB]"
              style={{ fontSize: i === 0 ? 'clamp(1.5rem, 4vw, 3rem)' : 'clamp(1.25rem, 3vw, 2.25rem)' }}
            >
              {value}
            </div>
            <div className="mt-2 text-xs sm:text-sm font-medium text-[#EBE4D3]">{label}</div>
            <div className="mt-0.5 text-[0.65rem] sm:text-xs text-[#EBE4D3]/45">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EducationTimeline() {
  return (
    <section id="education" aria-labelledby="education-heading">
      <h3
        id="education-heading"
        className="flex items-center gap-2.5 text-xs sm:text-sm font-medium uppercase tracking-[0.25em] text-[#EBE4D3]/60"
      >
        <GraduationCap size={16} className="text-[#0AAEBB]" aria-hidden="true" />
        Education
      </h3>

      <ol className="relative mt-6">
        {/* Connecting line through every node */}
        <span
          className="absolute left-[15px] sm:left-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-[#0AAEBB] via-[#0AAEBB]/40 to-[#EBE4D3]/10"
          aria-hidden="true"
        />
        {EDUCATION.map(({ key, Icon, title, institution, current, meta, scoreLabel, score }, i) => (
          <FadeIn
            as="li"
            key={key}
            delay={i * 0.12}
            y={20}
            className="relative pl-11 sm:pl-14 pb-5 sm:pb-6 last:pb-0"
          >
            {/* Timeline node */}
            <span
              className={`absolute left-0 top-0 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border ${
                current
                  ? 'border-[#0AAEBB] bg-[#0AAEBB] text-[#031211]'
                  : 'border-[#0AAEBB]/40 bg-[#031211] text-[#0AAEBB]'
              }`}
            >
              <Icon size={17} aria-hidden="true" />
            </span>

            <article className={`${GLASS} p-4 sm:p-5 ${current ? 'border-[#0AAEBB]/30' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-x-4 gap-y-2.5 sm:gap-y-3">
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold leading-snug text-[#EBE4D3]" style={{ fontSize: 'clamp(1rem, 1.4vw, 1.15rem)' }}>
                    {title}
                  </h4>
                  <p className="mt-1 text-sm font-light text-[#EBE4D3]/65">{institution}</p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xl sm:text-2xl font-bold leading-none text-[#0AAEBB]">{score}</div>
                  <div className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-[#EBE4D3]/45">
                    {scoreLabel}
                  </div>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {meta.map((m) => (
                  <li
                    key={m}
                    className={`rounded-full px-3 py-1 text-xs ${
                      m === 'Currently Pursuing'
                        ? 'bg-[#0AAEBB]/15 text-[#0AAEBB] font-medium'
                        : 'bg-[#EBE4D3]/[0.06] text-[#EBE4D3]/75'
                    }`}
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </article>
          </FadeIn>
        ))}
      </ol>
    </section>
  );
}

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative bg-[#0C0C0C] px-4 sm:px-8 md:px-10 py-16 sm:py-24 md:py-28"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 50% 40% at 85% 20%, rgba(10,174,187,0.07), transparent 70%)',
      }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading — matches the Skills section */}
        <div className="text-center lg:text-left">
          <FadeIn y={20}>
            <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.3em] text-xs sm:text-sm">
              Get to know me
            </p>
          </FadeIn>
          <FadeIn delay={0.1} y={30}>
            <h2
              className="mt-3 font-black uppercase leading-none tracking-tight text-[#EBE4D3]"
              style={{ fontSize: 'clamp(2.2rem, 9vw, 120px)' }}
            >
              About <span className="text-[#0AAEBB]">Me</span>
            </h2>
          </FadeIn>
        </div>

        <div className="mt-12 sm:mt-16 grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* LEFT — introduction, profile, interests */}
          <div className="lg:col-span-7 space-y-10 sm:space-y-12">
            <FadeIn delay={0.1} y={24}>
              <Introduction />
            </FadeIn>
            <FadeIn delay={0.15} y={24}>
              <ProfileCard />
            </FadeIn>
            <Interests />
          </div>

          {/* RIGHT — academic highlights + education timeline */}
          <div className="lg:col-span-5 space-y-10 sm:space-y-12">
            <FadeIn delay={0.15} y={24}>
              <AcademicHighlights />
            </FadeIn>
            <EducationTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
