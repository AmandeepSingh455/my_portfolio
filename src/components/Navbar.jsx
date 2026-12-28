import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Menu, X } from "lucide-react";
import { NAV_LINKS, PROFILE } from "../data/profile.js";
import { scrollToSection } from "../utils/scroll.js";
import useActiveSection from "../hooks/useActiveSection.js";

const SECTION_IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar() {
  const active = useActiveSection(SECTION_IDS);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Stronger shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on Escape or when resizing up to desktop
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1280 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 z-50 px-3 sm:px-5 md:px-8 transition-[top] duration-300 ${
        scrolled ? "top-2 sm:top-3" : "top-3 sm:top-5"
      }`}
    >
      <nav
        aria-label="Primary"
        className={`relative mx-auto max-w-7xl flex items-center justify-between gap-4 rounded-full border border-[#EBE4D3]/10 pl-5 pr-2 sm:pl-6 py-2 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled
            ? "bg-[#031211]/75 border-[#EBE4D3]/[0.14] shadow-[inset_0_1px_0_rgba(235,228,211,0.08),0_12px_32px_-12px_rgba(0,0,0,0.7)]"
            : "bg-[#031211]/45 shadow-[inset_0_1px_0_rgba(235,228,211,0.06),0_8px_24px_-12px_rgba(0,0,0,0.5)]"
        }`}
      >
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => go(e, "home")}
          className="group flex min-h-[40px] items-center py-0.5 transition-transform duration-200 hover:scale-105"
          aria-label="Home"
        >
          <img
            src="/images/logo-white.png"
            alt="AS Logo"
            className="h-8 sm:h-9 w-auto object-contain transition-all duration-200 filter drop-shadow-[0_2px_8px_rgba(10,174,187,0.3)] group-hover:drop-shadow-[0_2px_12px_rgba(10,174,187,0.6)]"
          />
        </a>

        {/* Desktop links — centered */}
        <ul className="hidden xl:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          {NAV_LINKS.map(({ id, label }) => {
            const isActive = active === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => go(e, id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative block rounded-full px-3.5 py-2 text-[0.95rem] transition-colors duration-200 ${
                    isActive
                      ? "text-[#EBE4D3] font-medium"
                      : "text-[#EBE4D3]/60 hover:text-[#EBE4D3] hover:bg-[#EBE4D3]/[0.06]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-[#0AAEBB]/20 ring-1 ring-inset ring-[#0AAEBB]/40"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {/* Resume: opens the PDF in a new tab (view + download from the viewer) */}
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#EBE4D3] text-[#031211] px-5 py-2.5 text-sm font-medium transition-colors duration-200 hover:bg-[#0AAEBB]"
          >
            <FileText size={16} aria-hidden="true" />
            Resume
          </a>

          {/* Hamburger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-full text-[#EBE4D3] transition-colors hover:bg-[#EBE4D3]/[0.08]"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile / tablet menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="xl:hidden mx-auto mt-2 max-w-7xl max-h-[calc(100svh-5.5rem)] overflow-y-auto rounded-3xl border border-[#EBE4D3]/10 bg-[#031211]/85 backdrop-blur-xl backdrop-saturate-150 p-3 shadow-[inset_0_1px_0_rgba(235,228,211,0.06),0_16px_40px_-12px_rgba(0,0,0,0.7)]"
          >
            <ul className="grid gap-1 sm:grid-cols-2">
              {NAV_LINKS.map(({ id, label }) => {
                const isActive = active === id;
                return (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => go(e, id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-base transition-colors ${
                        isActive
                          ? "bg-[#0AAEBB]/20 text-[#EBE4D3] font-medium"
                          : "text-[#EBE4D3]/70 hover:bg-[#EBE4D3]/[0.06] hover:text-[#EBE4D3]"
                      }`}
                    >
                      {label}
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0AAEBB]" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="sm:hidden mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[#EBE4D3] text-[#031211] px-4 py-3 font-medium transition-colors hover:bg-[#0AAEBB]"
            >
              <FileText size={18} aria-hidden="true" />
              View Resume
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
