type PlausibleWindow = Window & {
  plausible?: (name: string, options?: { props?: Record<string, string> }) => void;
};

export function trackEvent(name: string, props?: Record<string, string>) {
  const plausible = typeof window !== "undefined" ? (window as PlausibleWindow).plausible : undefined;
  if (plausible) {
    plausible(name, { props });
  }
}
