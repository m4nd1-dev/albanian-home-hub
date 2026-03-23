import { useEffect } from "react";

/**
 * Attaches an IntersectionObserver to all `.haven-reveal` elements within
 * the given root (defaults to `document`). When an element scrolls into
 * view, the `revealed` class is added and the observer stops watching it.
 *
 * Call once per page-level component — the hook cleans up on unmount.
 */
export function useScrollReveal(rootSelector?: string) {
  useEffect(() => {
    const root = rootSelector
      ? document.querySelector(rootSelector)
      : document;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>(".haven-reveal:not(.revealed)");
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootSelector]);
}
