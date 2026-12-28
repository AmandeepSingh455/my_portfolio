import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Download, Github, Linkedin, MessageCircle } from 'lucide-react';
import FadeIn from '../components/FadeIn.jsx';
import { PROFILE } from '../data/profile.js';
import { scrollToSection } from '../utils/scroll.js';

const VIDEO_SRC = '/videos/hero-background.mp4';
const REMOTE_VIDEO_SRC = 'https://raw.githubusercontent.com/solodev/hero-with-video-bg/master/videos/hero-video.mp4';
const VIDEO_POSTER = '/videos/hero-poster.jpg';

const FOCUS = [
  { label: 'MERN Stack', detail: 'Completed — building full-stack projects' },
  { label: 'AI / ML', detail: 'Currently exploring and learning' },
  { label: 'DSA', detail: 'Practicing in C++ and Java' },
];

const SOCIALS = [
  { label: 'GitHub', href: PROFILE.socials.github, Icon: Github },
  { label: 'LinkedIn', href: PROFILE.socials.linkedin, Icon: Linkedin },
  { label: 'WhatsApp', href: PROFILE.socials.whatsapp, Icon: MessageCircle },
];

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

function HeroVideo() {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Play only while the hero is on screen and motion is allowed
  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;

    if (reducedMotion) {
      video.pause();
      return;
    }

    const tryPlay = () => {
      video.play().catch(() => {});
    };

    tryPlay();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tryPlay();
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reducedMotion, failed]);

  if (failed) return null;

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 h-full w-full object-cover scale-105"
      autoPlay={!reducedMotion}
      muted
      loop
      playsInline
      preload={mobile ? 'metadata' : 'auto'}
      poster={VIDEO_POSTER}
      aria-hidden="true"
    >
      <source src={VIDEO_SRC} type="video/mp4" />
      <source src={REMOTE_VIDEO_SRC} type="video/mp4" onError={() => setFailed(true)} />
    </video>
  );
}

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden"
      style={{
        // Fallback shown if the video is missing or fails to load
        background:
          'radial-gradient(ellipse 70% 60% at 75% 30%, rgba(10,174,187,0.18), transparent 70%), #031211',
      }}
    >
      {/* Background video */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <HeroVideo />
        {/* Overlays: darker on the left where the text sits, fade into the next section */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#031211]/90 via-[#031211]/65 to-[#031211]/35" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0C0C0C]" />
      </div>

      {/* Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 md:px-12 pt-24 pb-16 sm:pt-32 sm:pb-24">
        <div className="max-w-3xl">
          <FadeIn delay={0.1} y={20}>
            <p className="text-[#0AAEBB] font-medium uppercase tracking-[0.25em] sm:tracking-[0.3em] text-xs sm:text-sm">
              Hello, I&apos;m
            </p>
          </FadeIn>

          <FadeIn delay={0.2} y={30}>
            <h1
              className="mt-3 text-[#EBE4D3] font-black uppercase leading-[0.95] tracking-tight"
              style={{ fontSize: 'clamp(2.35rem, 8vw, 7rem)' }}
            >
              {PROFILE.fullName}
            </h1>
          </FadeIn>

          <FadeIn delay={0.3} y={20}>
            <p
              className="mt-4 sm:mt-5 font-medium text-[#EBE4D3]"
              style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)' }}
            >
              <span className="text-[#0AAEBB]">Full-Stack Developer</span>
              <span className="mx-2 sm:mx-3 text-[#EBE4D3]/40">|</span>
              MERN Stack Developer
            </p>
          </FadeIn>

          <FadeIn delay={0.4} y={20}>
            <p
              className="mt-5 sm:mt-6 max-w-xl font-light leading-relaxed text-[#EBE4D3]/80"
              style={{ fontSize: 'clamp(0.95rem, 1.3vw, 1.125rem)' }}
            >
              I&apos;m a 3rd-year B.Tech Computer Science Engineering student, passionate about
              building modern web applications and exploring{' '}
              <span className="text-[#EBE4D3] font-normal">Artificial Intelligence</span> and{' '}
              <span className="text-[#EBE4D3] font-normal">Machine Learning</span>.
            </p>
          </FadeIn>

          <FadeIn delay={0.5} y={20}>
            <ul className="mt-6 sm:mt-7 grid gap-2.5 sm:gap-3">
              {FOCUS.map(({ label, detail }) => (
                <li key={label} className="flex items-baseline gap-2.5 sm:gap-3 text-sm sm:text-base">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 translate-y-[-2px] rounded-full bg-[#0AAEBB]" />
                  <span className="font-medium text-[#EBE4D3] w-24 sm:w-32 flex-shrink-0">{label}</span>
                  <span className="font-light text-[#EBE4D3]/65 min-w-0">{detail}</span>
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.6} y={20}>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('projects');
                }}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#0AAEBB] px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-medium text-[#031211] transition-colors duration-200 hover:bg-[#EBE4D3]"
              >
                Explore My Work
                <ArrowRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              <a
                href={PROFILE.resumeUrl}
                download={PROFILE.resumeFileName}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#EBE4D3]/40 px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-medium text-[#EBE4D3] transition-colors duration-200 hover:border-[#EBE4D3] hover:bg-[#EBE4D3]/10"
              >
                <Download size={18} aria-hidden="true" />
                Download Resume
              </a>
            </div>
          </FadeIn>

          <FadeIn delay={0.7} y={20}>
            <ul className="mt-7 sm:mt-8 flex items-center gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EBE4D3]/25 text-[#EBE4D3]/80 transition-colors duration-200 hover:border-[#0AAEBB] hover:text-[#0AAEBB]"
                  >
                    <Icon size={19} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('about');
        }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1 text-[#EBE4D3]/60 transition-colors hover:text-[#EBE4D3]"
      >
        <span className="text-[0.7rem] uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown size={18} className="motion-safe:animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
}
