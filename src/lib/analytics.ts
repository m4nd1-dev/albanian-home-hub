type PlausibleFn = (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;

declare global {
  interface Window {
    plausible?: PlausibleFn & { q?: unknown[] };
  }
}

export const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim() || "";
export const isAnalyticsEnabled = Boolean(PLAUSIBLE_DOMAIN);

export function initAnalytics() {
  if (typeof window === "undefined" || !isAnalyticsEnabled) return;
  if (window.plausible) return;

  window.plausible = ((eventName, options) => {
    (window.plausible!.q = window.plausible!.q || []).push([eventName, options]);
  }) as PlausibleFn & { q?: unknown[] };

  const script = document.createElement("script");
  script.defer = true;
  script.dataset.domain = PLAUSIBLE_DOMAIN;
  script.src = "https://plausible.io/js/script.hash.js";
  document.head.appendChild(script);
}

export function trackEvent(name: string, props?: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && window.plausible) {
    window.plausible(name, { props });
  }
}
