import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export const RECAPTCHA_SITE_KEY = "6Lcaj_4sAAAAAAi0WF2V8Uj2ytx3Wow-4cmRlCIo";

declare global {
  interface Window {
    grecaptcha?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => number;
      reset: (id?: number) => void;
      getResponse: (id?: number) => string;
    };
    onRecaptchaLoad?: () => void;
  }
}

const ensureScript = (onLoad: () => void) => {
  if (window.grecaptcha) {
    onLoad();
    return;
  }
  window.onRecaptchaLoad = onLoad;
  if (!document.querySelector("script[data-recaptcha]")) {
    const s = document.createElement("script");
    s.src = "https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit";
    s.async = true;
    s.defer = true;
    s.setAttribute("data-recaptcha", "true");
    document.head.appendChild(s);
  }
};

export interface RecaptchaVerifierHandle {
  reset: () => void;
}

interface Props {
  onChange: (token: string | null) => void;
  theme?: "light" | "dark";
  className?: string;
}

export const RecaptchaVerifier = forwardRef<RecaptchaVerifierHandle, Props>(
  ({ onChange, theme = "light", className }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<number | null>(null);

    useEffect(() => {
      const render = () => {
        if (!window.grecaptcha || !containerRef.current || widgetIdRef.current !== null) return;
        try {
          widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
            sitekey: RECAPTCHA_SITE_KEY,
            theme,
            callback: (token: string) => onChange(token),
            "expired-callback": () => onChange(null),
            "error-callback": () => onChange(null),
          });
        } catch { /* already rendered */ }
      };
      ensureScript(render);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useImperativeHandle(ref, () => ({
      reset: () => {
        onChange(null);
        try { window.grecaptcha?.reset(widgetIdRef.current ?? undefined); } catch { /* noop */ }
      },
    }));

    return <div ref={containerRef} className={className} />;
  },
);
RecaptchaVerifier.displayName = "RecaptchaVerifier";
