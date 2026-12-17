import { motion, useScroll } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-30 h-[3px] w-full origin-left bg-o"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
