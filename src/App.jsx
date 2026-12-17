import { AnimatePresence, motion } from "framer-motion";
import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ScrollProgress from "./components/ScrollProgress";
import { useMotionPref } from "./lib/motion-pref";
import Home from "./pages/Home";

const Opportunities = lazy(() => import("./pages/Opportunities"));
const Role = lazy(() => import("./pages/Role"));
const Apply = lazy(() => import("./pages/Apply"));
const Events = lazy(() => import("./pages/Events"));
const Event = lazy(() => import("./pages/Event"));
const Colleges = lazy(() => import("./pages/Colleges"));
const Startups = lazy(() => import("./pages/Startups"));
const Program = lazy(() => import("./pages/Program"));
const Join = lazy(() => import("./pages/Join"));
const Contact = lazy(() => import("./pages/Contact"));
const Login = lazy(() => import("./pages/Login"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

/* Scrolls to the top on a new page, or to #form / #register when the link asks for it. */
function ScrollOnEnter({ hash }) {
  useEffect(() => {
    const id = hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (target) {
      const t = setTimeout(() => target.scrollIntoView({ block: "start" }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [hash]);
  return null;
}

export default function App() {
  const location = useLocation();
  const { still } = useMotionPref();
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-o px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={location.pathname + location.search}
          className="relative z-[1]"
          initial={{ opacity: 0, y: still ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: still ? 0 : 8 }}
          transition={{ duration: still ? 0 : 0.3, ease: [0.2, 0.7, 0.1, 1] }}
        >
          <Suspense fallback={<div className="min-h-screen" />}>
            <ScrollOnEnter hash={location.hash} />
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/role/:id" element={<Role />} />
              <Route path="/apply" element={<Apply />} />
              <Route path="/events" element={<Events />} />
              <Route path="/event/:id" element={<Event />} />
              <Route path="/colleges" element={<Colleges />} />
              <Route path="/startups" element={<Startups />} />
              <Route path="/program" element={<Program />} />
              <Route path="/join" element={<Join />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </>
  );
}
