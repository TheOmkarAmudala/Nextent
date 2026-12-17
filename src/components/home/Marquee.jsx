import { motion, useAnimationFrame, useMotionValue, useScroll, useVelocity } from "framer-motion";
import { useRef } from "react";
import { useMotionPref } from "../../lib/motion-pref";

const WORDS = ["Internships", "Hackathons", "Founder sessions", "Demo days", "Campus programs", "Industry visits"];

/* An orange band of words that drifts slowly, speeds up a little while you scroll
   and eases into the direction you scroll. */
export default function Marquee() {
  const { still } = useMotionPref();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const x = useMotionValue(0);
  const track = useRef(null);
  const dir = useRef(1);
  const smooth = useRef(1);

  useAnimationFrame((_, delta) => {
    if (still || !track.current) return;
    const v = velocity.get();
    if (v) dir.current = v > 0 ? 1 : -1;
    smooth.current += (dir.current - smooth.current) * 0.03;
    const speed = 0.45 + Math.min(Math.abs(v) / 60, 30) * 0.04;
    let next = x.get() - speed * smooth.current * (delta / 16.7);
    const half = track.current.scrollWidth / 2;
    if (half > 0) {
      if (next < -half) next += half;
      if (next > 0) next -= half;
    }
    x.set(next);
  });

  const row = Array.from({ length: 4 }, (_, k) =>
    WORDS.map((w) => (
      <span key={`${k}-${w}`} className="flex">
        <span className="pr-7">{w}</span>
        <span className="pr-7">•</span>
      </span>
    )),
  );
  return (
    <div aria-hidden="true" className="relative z-[1] overflow-hidden bg-o py-[18px] text-ink">
      <motion.div ref={track} className="flex w-max text-xl font-semibold whitespace-nowrap" style={{ x }}>
        {row}
      </motion.div>
    </div>
  );
}
