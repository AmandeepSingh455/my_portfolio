import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import FadeIn from '../components/FadeIn.jsx';
import LiveProjectButton from '../components/LiveProjectButton.jsx';

const img = (file) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${file}.png&w=1280&q=85`;

// Paste each project's live website into `liveUrl` (full https:// link).
// Leave it as '' and the Live Project button shows as disabled.
const PROJECTS = [
  {
    id: 1,
    name: 'Nextlevel Studio',
    liveUrl: 'https://nextlevelstudio.com',
    category: 'Client',
    images: [
      img('hf_20260412_055344_5eff02e0-87a5-41ce-b64f-eb08da8f33db'),
      img('hf_20260412_055431_11d841fd-8b41-46a5-82e4-b04f2407a7d8'),
      img('hf_20260412_055451_e317bf2d-28d4-48cc-86b0-6f72f25b6327'),
    ],
  },
  {
    id: 2,
    name: 'Aura Brand Identity',
    liveUrl: 'https://aurabrand.com',
    category: 'Personal',
    images: [
      img('hf_20260412_055654_911201c5-36d9-4bc6-bac7-331adfce159f'),
      img('hf_20260412_055723_5ceda0b8-d9c2-4665-b2e3-83ba19ba76d1'),
      img('hf_20260412_055753_adc5dcbd-a8e6-49c0-b43a-9b030d835cea'),
    ],
  },
  {
    id: 3,
    name: 'Solaris Digital',
    liveUrl: 'https://solarisdigital.com',
    category: 'Client',
    images: [
      img('hf_20260412_055759_963cfb0b-4bd1-4b0f-9d0a-09bd6cf95b2f'),
      img('hf_20260412_060108_438f781a-9846-4dcc-89ab-c4e6cb830f5b'),
      img('hf_20260412_055818_9d062121-ad7e-46b9-999a-1a6a692ef1ee'),
    ],
  },
  {
    id: 4,
    name: 'Project Four',
    liveUrl: 'https://projectfour.com',
    category: 'Personal',
    images: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1280&q=85',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1280&q=85',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1280&q=85',
    ],
  },
  {
    id: 5,
    name: 'Project Five',
    liveUrl: 'https://projectfive.com',
    category: 'Personal',
    images: [
      'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1280&q=85',
      'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1280&q=85',
      'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1280&q=85',
    ],
  },
];

const RADIUS = 'rounded-3xl sm:rounded-[50px] md:rounded-[60px]';
const IMAGE_RADIUS = 'rounded-2xl sm:rounded-[50px] md:rounded-[60px]';

// Shows the image, or a neat placeholder until the screenshot is added
function ProjectImage({ src, alt, className = '', style }) {
  const [broken, setBroken] = useState(!src);

  if (broken) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 border border-dashed border-[#D7E2EA]/20 bg-[#D7E2EA]/[0.03] text-[#D7E2EA]/35 ${IMAGE_RADIUS} ${className}`}
        style={style}
        role="img"
        aria-label={`${alt} (image coming soon)`}
      >
        <ImagePlus size={28} strokeWidth={1.5} aria-hidden="true" />
        <span className="text-xs uppercase tracking-[0.2em]">Image coming soon</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
      className={`object-cover ${IMAGE_RADIUS} ${className}`}
      style={style}
    />
  );
}

function ProjectCard({ project, index, total, progress }) {
  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);
  const [col1a, col1b, col2] = project.images;

  return (
    <div className="min-h-[62svh] pb-5 sm:min-h-0 sm:pb-0 sm:h-[85vh] sticky top-20 md:top-24">
      <motion.div
        className={`relative origin-top bg-[#0C0C0C] border-2 border-[#D7E2EA] p-3.5 sm:p-6 md:p-8 ${RADIUS}`}
        style={{ scale, top: `${index * 22}px` }}
      >
        {/* Top row */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-3 sm:mb-6 md:mb-8">
          <div className="flex items-center gap-2.5 sm:gap-6 md:gap-8 min-w-0">
            <span
              className="hero-heading font-black leading-none flex-shrink-0"
              style={{ fontSize: 'clamp(2.25rem, 10vw, 140px)' }}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0">
              <span className="text-[#D7E2EA]/60 font-light uppercase tracking-widest text-[0.7rem] sm:text-sm">
                {project.category}
              </span>
              <h3
                className="text-[#D7E2EA] font-medium uppercase leading-tight break-words"
                style={{ fontSize: 'clamp(0.95rem, 2.2vw, 2.1rem)' }}
              >
                {project.name}
              </h3>
            </div>
          </div>
          <LiveProjectButton href={project.liveUrl} projectName={project.name} />
        </div>

        {/* Mobile image grid (< 640px): featured preview + 2 compact previews */}
        <div className="sm:hidden flex flex-col gap-2">
          <ProjectImage
            src={col2}
            alt={`${project.name} preview 3`}
            className="w-full h-40"
          />
          <div className="grid grid-cols-2 gap-2">
            <ProjectImage
              src={col1a}
              alt={`${project.name} preview 1`}
              className="w-full h-[84px]"
            />
            <ProjectImage
              src={col1b}
              alt={`${project.name} preview 2`}
              className="w-full h-[84px]"
            />
          </div>
        </div>

        {/* Tablet & Desktop image grid (>= 640px) — unchanged */}
        <div className="hidden sm:flex gap-4 items-stretch">
          <div className="flex flex-col gap-4" style={{ width: '40%' }}>
            <ProjectImage
              src={col1a}
              alt={`${project.name} preview 1`}
              className="w-full"
              style={{ height: 'clamp(130px, min(18vw, 24vh), 320px)' }}
            />
            <ProjectImage
              src={col1b}
              alt={`${project.name} preview 2`}
              className="w-full"
              style={{ height: 'clamp(160px, min(24vw, 32vh), 440px)' }}
            />
          </div>
          <div style={{ width: '60%' }} className="flex flex-col">
            <ProjectImage
              src={col2}
              alt={`${project.name} preview 3`}
              className="w-full h-full flex-1"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function ProjectsSection() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="projects"
      className="relative z-10 bg-[#FFFFFF] px-3 sm:px-4 md:px-6 lg:px-8 pt-6 sm:pt-8 md:pt-10 pb-20 sm:pb-44 md:pb-52"
    >
      <FadeIn y={40}>
        <h2
          className="font-black uppercase leading-none tracking-tight text-center mb-10 sm:mb-20 md:mb-28"
          style={{ fontSize: 'clamp(2.4rem, 12vw, 160px)' }}
        >
          <span className="text-[#000000]">Project</span>
          <span className="text-[#0AAEBB]">s</span>
        </h2>
      </FadeIn>

      <div ref={containerRef} className="w-full max-w-[1800px] mx-auto pb-8 sm:pb-28 md:pb-36">
        {PROJECTS.map((project, i) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={i}
            total={PROJECTS.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}
