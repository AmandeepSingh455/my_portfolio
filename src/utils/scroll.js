const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smoothly scroll to a section by id. Offset for the fixed navbar
// comes from `scroll-margin-top` in index.css.
export function scrollToSection(id) {
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

  if (id === 'home') {
    window.scrollTo({ top: 0, behavior });
  } else {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior, block: 'start' });
  }

  // Keep the URL in sync without triggering a jump
  if (window.history?.replaceState) {
    window.history.replaceState(null, '', id === 'home' ? ' ' : `#${id}`);
  }
}
