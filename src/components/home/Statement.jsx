import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useMotionPref } from "../../lib/motion-pref";

const TEXT = "Classrooms teach the theory. NextENT puts you in the room where companies get built.";

function Word({ progress, index, total, children }) {
  const start = index / total;
  const opacity = useTransform(progress, [start, Math.min(1, start + 1 / total)], [0.18, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/* A large statement whose words light up one by one as it scrolls up the screen. */
export default function Statement() {
  const ref = useRef(null);
  const { still } = useMotionPref();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "start 0.25"] });
  const words = TEXT.split(" ");
  return (
    <p ref={ref} className="max-w-[1100px] text-[clamp(34px,4.6vw,64px)] leading-[1.08] font-bold tracking-[-0.035em]">
      {still
        ? TEXT
        : words.map((w, i) => (
            <span key={`${w}-${i}`}>
              <Word progress={scrollYProgress} index={i} total={words.length}>
                {w}
              </Word>{" "}
            </span>
          ))}
    </p>
  );
}
