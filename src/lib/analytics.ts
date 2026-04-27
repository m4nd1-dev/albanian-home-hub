type PlausibleEvent = (name: string, options?: { props?: Record<string, string> }) => void;

declare global {
  interface Window {
    plausible?: PlausibleEvent;
  }
}

export function trackEvent(name: string, props?: Record<string, string>) {
  window.plausible?.(name, { props });
}
