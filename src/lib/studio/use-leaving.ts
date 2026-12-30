import { useEffect, useRef } from "react";

/**
 * Calls `save` when the page is left, reloaded or put away. "beforeunload" alone is not enough: an iPhone never
 * sends it, and may close a page in the background without another word.
 */
export function useLeaving(save: () => void) {
  const latest = useRef(save);
  useEffect(() => { latest.current = save; });
  useEffect(() => {
    const leave = () => latest.current();
    const away = () => { if (document.visibilityState === "hidden") leave(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", away);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", away);
    };
  }, []);
}
