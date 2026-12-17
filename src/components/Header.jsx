import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { NAV } from "../data/content";
import { useAuth } from "../lib/auth";
import { themeStyle } from "../lib/theme";
import Btn from "./Btn";
import Logo from "./Logo";

const PROBE_Y = 38;

/* The theme of the section under the header, so the header text stays readable. */
function themeUnderHeader() {
  for (const s of document.querySelectorAll("main [data-theme], footer[data-theme]")) {
    const b = s.getBoundingClientRect();
    if (b.top <= PROBE_Y && b.bottom > PROBE_Y) {
      // A wipe section has no background, so the page color behind it decides.
      return "wipe" in s.dataset ? document.documentElement.dataset.bg || s.dataset.theme : s.dataset.theme;
    }
  }
  return null;
}

export default function Header() {
  const { pathname } = useLocation();
  const { user, isAdmin } = useAuth();
  const account = isAdmin ? { to: "/admin", label: "Dashboard" } : { to: "/login", label: user ? "Account" : "Log in" };
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [open, setOpen] = useState(false);
  const last = useRef(0);
  const menuBtn = useRef(null);
  const closeBtn = useRef(null);
  const wasOpen = useRef(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const d = y - last.current;
    if (d > 14 && y > 300) setHidden(true);
    else if (d < -12 || y < 120) setHidden(false);
    last.current = y;
    const t = themeUnderHeader();
    if (t) setTheme(t);
  });

  // A new page closes the menu and brings the header back.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
    setHidden(false);
  }

  useEffect(() => {
    last.current = 0;
    let id = 0;
    const check = () => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => setTheme(themeUnderHeader() || "dark"));
    };
    check();
    // Pages load on demand, so look again once the new page's sections are in place.
    const main = document.querySelector("main");
    const watcher = main && new MutationObserver(check);
    watcher?.observe(main, { childList: true, subtree: true });
    // The homepage color change can finish after scrolling stops, so look again when it does.
    const bgWatcher = new MutationObserver(check);
    bgWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bg"] });
    return () => {
      cancelAnimationFrame(id);
      watcher?.disconnect();
      bgWatcher.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    // Focus goes into the menu when it opens and back to the menu button when it closes.
    if (open) closeBtn.current?.focus();
    else if (wasOpen.current) menuBtn.current?.focus({ preventScroll: true });
    wasOpen.current = open;
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const navCurrent = (to) =>
    pathname === to ||
    (to === "/opportunities" && pathname.startsWith("/role/")) ||
    (to === "/events" && pathname.startsWith("/event/"));

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-20 text-(--fg) transition-colors duration-300"
        style={themeStyle(theme)}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.1, 1] }}
        data-testid="site-header"
      >
        <div className="wrap flex h-[76px] items-center justify-between">
          <Link to="/" aria-label="NextENT home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden gap-8 text-[15px] font-medium min-[901px]:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="navlink" aria-current={navCurrent(n.to) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-5 min-[901px]:flex">
            {isAdmin ? (
              <Btn to="/admin" variant="secondary">
                Dashboard
              </Btn>
            ) : (
              <Link to="/login" className="navlink text-[15px] font-medium" aria-current={pathname === "/login" ? "page" : undefined}>
                {user ? "Account" : "Log in"}
              </Link>
            )}
            <Btn to="/join" magnetic>
              Join NextENT
            </Btn>
          </div>
          <button
            ref={menuBtn}
            type="button"
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-(--ln) min-[901px]:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 6h14M2 12h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.dialog
            open
            id="mobile-menu"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 m-0 flex h-full max-h-none w-full max-w-none flex-col justify-center border-0 bg-o p-8 text-ink"
            initial={{ clipPath: "circle(0% at calc(100% - 42px) 38px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 42px) 38px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 42px) 38px)" }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <button
              type="button"
              className="absolute top-4 right-5 size-11 cursor-pointer rounded-full border border-ink/30 text-xl font-semibold"
              aria-label="Close menu"
              ref={closeBtn}
              onClick={() => setOpen(false)}
            >
              ×
            </button>
            <nav aria-label="Mobile" className="grid">
              {[...NAV, { to: "/join", label: "Join NextENT" }, account].map((n) => (
                <Link key={n.to} to={n.to} className="text-[44px] leading-[1.25] font-bold tracking-[-0.04em]" onClick={() => setOpen(false)}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </motion.dialog>
        )}
      </AnimatePresence>
    </>
  );
}
