const activeTimers = new WeakMap<HTMLElement, number>();

export function highlightSectionHeading(target: HTMLElement | null) {
  if (!target) return;
  const heading =
    target.querySelector<HTMLElement>(
      '.section-heading, .subsection-title, .case-heading, h2, h3'
    ) ?? target;

  const prev = activeTimers.get(heading);
  if (prev) window.clearTimeout(prev);

  heading.classList.remove('heading-highlight');
  // Force reflow to restart animation on repeated jumps
  void heading.offsetWidth;
  heading.classList.add('heading-highlight');

  const timer = window.setTimeout(() => {
    heading.classList.remove('heading-highlight');
    activeTimers.delete(heading);
  }, 950);

  activeTimers.set(heading, timer);
}

export function scrollToSectionWithHighlight(href: string): boolean {
  if (!href.startsWith('#')) return false;
  const target = document.querySelector<HTMLElement>(href);
  if (!target) return false;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });

  if (reduced) {
    highlightSectionHeading(target);
  } else {
    window.setTimeout(() => highlightSectionHeading(target), 320);
  }
  return true;
}
