import { MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "nx-still";

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch (err) {
    console.warn("Motion preference could not be read, using the default", err);
    return false;
  }
}

function save(on) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch (err) {
    console.warn("Motion preference could not be saved for next visit", err);
  }
}

const QUERY = "(prefers-reduced-motion: reduce)";
const media = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(QUERY) : null);

/* Follows the system "reduce motion" setting live, so a change applies without a reload. */
function useSystemReduced() {
  return useSyncExternalStore(
    (onChange) => {
      const m = media();
      m?.addEventListener?.("change", onChange);
      return () => m?.removeEventListener?.("change", onChange);
    },
    () => Boolean(media()?.matches),
    () => false,
  );
}

const MotionPrefContext = createContext({ still: false, calm: false, toggleCalm: () => {} });

/* "still" is true when the visitor's system asks for reduced motion or when they
   switch it on with the footer button. Framer animations follow it through MotionConfig. */
export function MotionPrefProvider({ children }) {
  const systemReduced = useSystemReduced();
  const [calm, setCalm] = useState(readSaved);
  const still = Boolean(systemReduced) || calm;

  useEffect(() => {
    document.documentElement.classList.toggle("still", still);
  }, [still]);

  const toggleCalm = useCallback(() => {
    setCalm((on) => {
      save(!on);
      return !on;
    });
  }, []);

  const value = useMemo(() => ({ still, calm, toggleCalm }), [still, calm, toggleCalm]);
  return (
    <MotionPrefContext.Provider value={value}>
      <MotionConfig reducedMotion={still ? "always" : "never"}>{children}</MotionConfig>
    </MotionPrefContext.Provider>
  );
}

export const useMotionPref = () => useContext(MotionPrefContext);
