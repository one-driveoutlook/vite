
import { useEffect, useRef } from "react";

export default function TurnstileWidget({ onToken }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbackRef = useRef(onToken);

  useEffect(() => {
    callbackRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let cancelled = false;

    const render = () => {
      if (
        cancelled ||
        !window.turnstile ||
        !containerRef.current ||
        widgetIdRef.current !== null
      ) return;

      const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

      if (!sitekey) {
        console.error("Missing VITE_TURNSTILE_SITE_KEY");
        return;
      }

      widgetIdRef.current = window.turnstile.render(
        containerRef.current,
        {
          sitekey,
          action: "login",
          theme: "auto",

          callback: (token) => {
            callbackRef.current(token);
          },

          "expired-callback": () => {
            callbackRef.current("");
          },

          "error-callback": (error) => {
            console.error("Turnstile error:", error);
            callbackRef.current("");
          },

          "timeout-callback": () => {
            callbackRef.current("");
          }
        }
      );
    };

    const script = document.querySelector(
      'script[src*="challenges.cloudflare.com/turnstile"]'
    );

    if (window.turnstile) {
      render();
    } else if (script) {
      script.addEventListener("load", render);
      script.addEventListener("error", () => {
        console.error("Turnstile script failed to load.");
      });
    }

    return () => {
      cancelled = true;

      if (script) {
        script.removeEventListener("load", render);
      }

      if (
        widgetIdRef.current !== null &&
        window.turnstile
      ) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} />;
}
