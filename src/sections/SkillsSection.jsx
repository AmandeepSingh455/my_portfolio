import { useEffect, useState } from 'react';
import { Code2 } from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import { SKILL_ROWS } from '../data/skills.js';

// Each half of a marquee track must be wider than the widest screen,
// so short rows get repeated until they have at least this many cards.
const MIN_CARDS_PER_HALF = 12;
// Seconds per card — keeps visual speed similar across rows of different length
const SECONDS_PER_CARD = 3.2;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

function SkillIcon({ skill, exploring }) {
  const [broken, setBroken] = useState(false);
  const Fallback = skill.Icon || Code2;

  return (
    <span
      className={`flex h-8 w-8 md:h-11 md:w-11 flex-shrink-0 items-center justify-center rounded-lg md:rounded-xl ${
        exploring ? 'bg-[#0AAEBB]/15' : 'bg-[#F3F4F6] border border-[#E5E7EB]'
      }`}
    >
      {skill.logo && !broken ? (
        <img
          src={skill.logo}
          alt=""
          width={26}
          height={26}
          loading="lazy"
          draggable={false}
          className="h-[18px] w-[18px] md:h-[26px] md:w-[26px] object-contain"
          onError={() => setBroken(true)}
        />
      ) : (
        <Fallback
          size={22}
          strokeWidth={1.75}
          className={`h-[17px] w-[17px] md:h-[22px] md:w-[22px] ${exploring ? 'text-[#0AAEBB]' : 'text-[#111827]'}`}
          aria-hidden="true"
        />
      )}
    </span>
  );
}

function SkillCard({ skill, index, exploring, hidden }) {
  // Alternate tilt and float timing so the row doesn't move in lockstep
  const tilt = index % 2 === 0 ? 'skill-tilt-a' : 'skill-tilt-b';
  const floatDelay = `${(index % 5) * -0.8}s`;

  return (
    <li className="skill-float flex-shrink-0" style={{ animationDelay: floatDelay }} aria-hidden={hidden || undefined}>
      <div
        className={`skill-card ${tilt} flex items-center gap-2 md:gap-3 rounded-xl md:rounded-2xl border px-2.5 py-2 md:px-4 md:py-3.5 backdrop-blur-md ${
          exploring
            ? 'border-dashed border-[#0AAEBB]/45 bg-[#0AAEBB]/[0.06]'
            : 'border-[#E5E7EB] bg-white'
        }`}
      >
        <SkillIcon skill={skill} exploring={exploring} />
        <div className="flex flex-col pr-0.5 md:pr-1">
          {skill.tag && (
            <span className="text-[0.56rem] md:text-[0.68rem] uppercase tracking-[0.16em] md:tracking-[0.18em] text-[#0AAEBB] font-semibold">
              {skill.tag}
            </span>
          )}
          <span className="whitespace-nowrap text-xs md:text-base font-medium text-[#111827]">
            {skill.name}
          </span>
        </div>
      </div>
    </li>
  );
}

function MarqueeRow({ row, reducedMotion }) {
  const { skills, direction, exploring, label } = row;

  // Reduced motion: a calm, wrapped grid with each skill shown once
  if (reducedMotion) {
    return (
      <div>
        <RowLabel label={label} exploring={exploring} />
        <ul className="flex flex-wrap justify-center gap-3 px-5 sm:px-8 md:px-10">
          {skills.map((skill, i) => (
            <SkillCard key={skill.name} skill={skill} index={i} exploring={exploring} />
          ))}
        </ul>
      </div>
    );
  }

  const repeats = Math.max(1, Math.ceil(MIN_CARDS_PER_HALF / skills.length));
  const half = Array.from({ length: repeats }, () => skills).flat();
  const duration = `${half.length * SECONDS_PER_CARD}s`;

  return (
    <div>
      <RowLabel label={label} exploring={exploring} />
      <div className="skills-row skills-mask overflow-hidden py-2.5 md:py-5">
        {/* Screen readers get one clean list; the moving copies are hidden from them */}
        <ul className="sr-only">
          {skills.map((s) => (
            <li key={s.name}>{s.name}</li>
          ))}
        </ul>
        <div
          className={`skills-track flex w-max ${direction === 'right' ? 'skills-track-right' : 'skills-track-left'}`}
          style={{ animationDuration: duration }}
        >
          {/* Two identical halves; the track moves exactly one half, then loops invisibly */}
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex gap-2.5 md:gap-4 pr-2.5 md:pr-4" aria-hidden="true">
              {half.map((skill, i) => (
                <SkillCard
                  key={`${copy}-${i}`}
                  skill={skill}
                  index={i}
                  exploring={exploring}
                  hidden
                />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

function RowLabel({ label, exploring }) {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-10 mb-0.5 md:mb-1 flex items-center gap-2 md:gap-3">
      <span
        className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${exploring ? 'bg-[#0AAEBB] animate-pulse motion-reduce:animate-none' : 'bg-[#0AAEBB]'}`}
        aria-hidden="true"
      />
      <h3 className="text-[0.65rem] md:text-xs uppercase tracking-[0.18em] md:tracking-[0.25em] font-semibold text-[#374151]">{label}</h3>
    </div>
  );
}

export default function SkillsSection() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      id="skills"
      className="relative bg-[#FFFFFF] py-12 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-10 text-center">
        <FadeIn y={20}>
          <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.3em] text-xs sm:text-sm">
            Skills
          </p>
        </FadeIn>
        <FadeIn delay={0.1} y={30}>
          <h2
            className="mt-2 md:mt-3 font-black uppercase leading-none tracking-tight text-[#000000]"
            style={{ fontSize: 'clamp(2.1rem, 9vw, 120px)' }}
          >
            My Tech <span className="text-[#0AAEBB]">Stack</span>
          </h2>
        </FadeIn>
        <FadeIn delay={0.2} y={20}>
          <p
            className="mx-auto mt-3 md:mt-5 max-w-xl font-light leading-relaxed text-[#4B5563] text-[0.875rem] md:text-[length:clamp(0.95rem,1.4vw,1.15rem)]"
          >
            Technologies and tools I use to build, learn, and create.
          </p>
        </FadeIn>
      </div>

      <FadeIn delay={0.3} y={30} className="mt-8 md:mt-16 flex flex-col gap-3.5 md:gap-8">
        {SKILL_ROWS.map((row) => (
          <MarqueeRow key={row.id} row={row} reducedMotion={reducedMotion} />
        ))}
      </FadeIn>
    </section>
  );
}
