import { motion, useMotionValue, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import { useMotionPref } from "../lib/motion-pref";

const VARIANT = { primary: "btn-primary", secondary: "btn-secondary", ink: "btn-ink" };
const MotionLink = motion.create(Link);

/* A pill button that links somewhere. With magnetic, it leans gently toward the pointer. */
export default function Btn({ to, variant = "primary", magnetic = false, className = "", children, ...rest }) {
  const { still } = useMotionPref();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 18 });
  const sy = useSpring(y, { stiffness: 200, damping: 18 });
  const lean = magnetic && !still;

  const onMove = (e) => {
    if (!lean) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.14);
    y.set((e.clientY - r.top - r.height / 2) * 0.14);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <MotionLink
      to={to}
      className={`btn ${VARIANT[variant]} ${className}`}
      style={lean ? { x: sx, y: sy } : undefined}
      onPointerMove={onMove}
      onPointerLeave={reset}
      {...rest}
    >
      {children}
    </MotionLink>
  );
}
