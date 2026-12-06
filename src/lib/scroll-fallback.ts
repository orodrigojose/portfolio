// On browsers without view timelines, one pixel of travel advances the paused
// CSS animation by one millisecond.
export function trackScrollEntries() {
  const entries = Array.from(document.querySelectorAll<HTMLElement | SVGElement>(
    ".landing .scroll-words, .landing .scroll-icon",
  ));
  if (!entries.length) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 639px)");
  let frame = 0;

  const update = () => {
    frame = 0;
    const distances = entries.map(element => {
      const wordInset = compact.matches ? 0.14 : 0.22;
      const inset = element.classList.contains("scroll-words") ? wordInset : 0.12;
      return Math.round(innerHeight * (1 - inset) - element.getBoundingClientRect().top);
    });
    entries.forEach((element, index) => {
      const position = Math.min(300, Math.max(0, distances[index])) + "ms";
      if (element.style.getPropertyValue("--scroll-time") !== position) {
        element.style.setProperty("--scroll-time", position);
      }
    });
  };

  const schedule = () => {
    if (!frame && !motion.matches) frame = requestAnimationFrame(update);
  };

  entries.forEach(element => element.setAttribute("data-scroll-fallback", ""));
  schedule();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  motion.addEventListener("change", schedule);
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    motion.removeEventListener("change", schedule);
    cancelAnimationFrame(frame);
    entries.forEach(element => {
      element.removeAttribute("data-scroll-fallback");
      element.style.removeProperty("--scroll-time");
    });
  };
}
