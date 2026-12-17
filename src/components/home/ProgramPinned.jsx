import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";
import { PROGRAM_STEPS } from "../../data/content";
import { useMotionPref } from "../../lib/motion-pref";
import Btn from "../Btn";
import Section from "../Section";
import SplitText from "../SplitText";
import Tile from "../Tile";

/* The program section stays pinned while you scroll through its four steps.
   The active step lights up and its photo fades in. */
export default function ProgramPinned() {
  const ref = useRef(null);
  const { still } = useMotionPref();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(PROGRAM_STEPS.length - 1, Math.floor(p * PROGRAM_STEPS.length)));
  });

  return (
    <Section
      theme="dark"
      wipe
      id="program"
      ref={ref}
      className={still ? "py-24" : "h-[320vh] max-[900px]:h-[300vh]"}
    >
      <div className={still ? "" : "sticky top-0 flex h-screen items-center"}>
        <div className="wrap w-full">
          <div className="grid w-full grid-cols-2 items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-5">
            <div>
              <span className="eyebrow">The program</span>
              <SplitText>
                Learn it. Build it. <span className="text-o">Pitch it.</span>
              </SplitText>
              <ol className="relative mt-10 grid list-none gap-[26px] p-0 max-[900px]:mt-5 max-[900px]:gap-3.5">
                {PROGRAM_STEPS.map((s, i) => {
                  const on = still || i === active;
                  return (
                    <motion.li
                      key={s.title}
                      className="grid grid-cols-[40px_minmax(0,1fr)] gap-5"
                      aria-current={i === active ? "step" : undefined}
                      animate={{ opacity: on ? 1 : 0.55, x: on && !still ? 4 : 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <b
                        className={`grid size-10 place-items-center rounded-full border font-semibold transition-colors duration-400 ${
                          i === active ? "border-o bg-o text-ink" : "border-(--ln)"
                        }`}
                      >
                        {i + 1}
                      </b>
                      <div>
                        <h3>{s.title}</h3>
                        <p className={`mu mt-1 text-base ${on ? "" : "max-[900px]:hidden"}`}>{s.text}</p>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
              <div className="mt-9 h-0.5 overflow-hidden rounded bg-(--ln)">
                <motion.i className="block h-full origin-left bg-o" style={{ scaleX: still ? 1 : scrollYProgress }} />
              </div>
              <Btn to="/program" variant="secondary" magnetic className="mt-8">
                See how the program works
              </Btn>
            </div>
            <div className="relative h-[min(560px,70vh)] max-[900px]:order-first max-[900px]:h-[26vh]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.2, 0.7, 0.1, 1] }}
                >
                  <Tile caption={PROGRAM_STEPS[active].caption} image={PROGRAM_STEPS[active].image} className="h-full" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
