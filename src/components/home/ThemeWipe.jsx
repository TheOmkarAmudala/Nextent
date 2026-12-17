import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { useMotionPref } from "../../lib/motion-pref";
import { THEMES, applyTheme } from "../../lib/theme";

const CLOSED = (at) => `circle(0% at ${at})`;
const OPEN = (at) => `circle(150% at ${at})`;

/* Sections marked with data-wipe have no background of their own. When one reaches the
   middle of the screen, the page color behind them changes with a circle that grows from
   the bottom edge (scrolling down) or the top edge (scrolling up). On the homepage only the
   move into the dark program section changes color, so this happens once each way. */
export default function ThemeWipe({ start = "light" }) {
  const overlay = useRef(null);
  const { still } = useMotionPref();
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);

  useEffect(() => {
    const root = document.documentElement;
    const el = overlay.current;
    let current = start;
    let running = null;
    let pending = null;
    let timer = 0;
    let lastY = window.scrollY;
    let down = true;
    applyTheme(root, start);

    const go = (theme, fromBelow) => {
      if (theme === current) return;
      current = theme;
      if (stillRef.current) {
        applyTheme(root, theme);
        return;
      }
      const at = fromBelow ? "50% 100%" : "50% 0%";
      el.style.background = THEMES[theme][0];
      applyTheme(root, theme, { skipBackground: true });
      running = animate(el, { clipPath: [CLOSED(at), OPEN(at)] }, { duration: 1.1, ease: [0.6, 0.05, 0.3, 1] });
      running.then(() => {
        root.style.setProperty("--bg", THEMES[theme][0]);
        el.style.clipPath = CLOSED(at);
        running = null;
        flush();
      });
    };
    const flush = () => {
      if (!pending || running) return;
      const p = pending;
      pending = null;
      go(...p);
    };
    const want = (theme, fromBelow) => {
      pending = [theme, fromBelow];
      clearTimeout(timer);
      timer = setTimeout(flush, 160);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) want(e.target.dataset.theme, down);
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    document.querySelectorAll("[data-wipe]").forEach((s) => io.observe(s));
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) down = y > lastY;
      lastY = y;
    };
    addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      clearTimeout(timer);
      running?.stop();
      el.style.clipPath = CLOSED("50% 100%");
      removeEventListener("scroll", onScroll);
    };
  }, [start]);

  return (
    <div
      ref={overlay}
      aria-hidden="true"
      data-testid="theme-wipe"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ clipPath: CLOSED("50% 100%") }}
    />
  );
}
