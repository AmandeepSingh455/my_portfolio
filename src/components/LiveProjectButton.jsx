import { ArrowUpRight } from 'lucide-react';

// Only real http(s) links count as a live URL
const isValidUrl = (url) => typeof url === 'string' && /^https?:\/\/\S+$/i.test(url.trim());

export default function LiveProjectButton({ href, projectName, className = '' }) {
  // If a project has no live URL, disable the button with not-allowed cursor
  if (!isValidUrl(href)) {
    return (
      <span
        role="link"
        aria-disabled="true"
        title="Live link coming soon"
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#0AAEBB]/40 bg-[#FFFFFF]/70 text-[#000000]/50 font-medium uppercase tracking-widest px-5 py-2.5 sm:px-10 sm:py-3.5 text-xs sm:text-base whitespace-nowrap cursor-not-allowed opacity-60 select-none ${className}`}
      >
        Live Project
        <ArrowUpRight size={18} className="text-[#0AAEBB]/50" aria-hidden="true" />
      </span>
    );
  }

  return (
    <a
      href={href.trim()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={projectName ? `Open ${projectName} live site in a new tab` : 'Open live project in a new tab'}
      className={`group relative z-10 inline-flex items-center justify-center gap-2 rounded-full border border-[#0AAEBB] bg-[#FFFFFF] text-[#000000] font-medium uppercase tracking-widest px-5 py-2.5 sm:px-10 sm:py-3.5 text-xs sm:text-base whitespace-nowrap cursor-pointer shadow-sm transition-all duration-300 ease-out hover:scale-105 active:scale-95 hover:bg-[#0AAEBB] hover:text-[#000000] hover:border-[#0AAEBB] hover:shadow-[0_0_24px_rgba(10,174,187,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0AAEBB] ${className}`}
    >
      <span>Live Project</span>
      <ArrowUpRight
        size={18}
        className="text-[#0AAEBB] transition-all duration-300 group-hover:text-[#000000] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </a>
  );
}
