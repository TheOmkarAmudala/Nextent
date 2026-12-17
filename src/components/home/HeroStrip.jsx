import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useMotionPref } from "../../lib/motion-pref";
import Tile from "../Tile";

const TILES = [
  ["Demo day pitch", "pitch", 0.02],
  ["Founder workshop", "workshop", 0.05],
  ["Hackathon team", "hack", 0.03],
  ["Startup office visit", "team", 0.06],
];

function StripTile({ caption, image, depth, index }) {
  const { still } = useMotionPref();
  const { scrollY } = useScroll();
  const lift = useSpring(useTransform(scrollY, [0, 900], [0, -900 * depth], { clamp: true }), { stiffness: 80, damping: 20 });
  return (
    <motion.div
      className={`h-full ${index > 0 ? "max-[600px]:hidden" : ""} ${index > 2 ? "max-[900px]:hidden" : ""}`}
      style={still ? undefined : { y: lift }}
      initial={{ clipPath: "inset(100% 0 0 0 round 16px)" }}
      whileInView={{ clipPath: "inset(0% 0 0 0 round 16px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.1, delay: index * 0.08, ease: [0.2, 0.7, 0.1, 1] }}
    >
      <Tile caption={caption} image={image} className="h-full" />
    </motion.div>
  );
}

/* Four photos that wipe up into place, then drift at slightly different speeds on scroll. */
export default function HeroStrip() {
  return (
    <div className="mt-[72px] grid h-[min(440px,48vw)] grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-4 max-[900px]:h-80 max-[900px]:grid-cols-[1.5fr_1fr_1fr] max-[600px]:h-60 max-[600px]:grid-cols-1">
      {TILES.map(([caption, image, depth], i) => (
        <StripTile key={image} caption={caption} image={image} depth={depth} index={i} />
      ))}
    </div>
  );
}
