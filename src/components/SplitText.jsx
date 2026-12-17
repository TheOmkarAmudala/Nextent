import { motion } from "framer-motion";
import { Children, cloneElement, isValidElement } from "react";

const word = {
  hidden: { y: "105%" },
  shown: (i) => ({ y: 0, transition: { duration: 0.8, delay: Math.min(i * 0.04, 0.48), ease: [0.2, 0.7, 0.1, 1] } }),
};

/* Splits text into words that slide up one after another when the heading scrolls into view.
   Screen readers get the plain text through aria-label. */
export default function SplitText({ as = "h2", className = "", children, ...rest }) {

  const label = textOf(children);
  const Tag = motion[as];
  return (
    <Tag className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.2 }} aria-label={label} {...rest}>
      <span aria-hidden="true">{splitWords(children, 0).nodes}</span>
    </Tag>
  );
}

/* Wraps every word in its own sliding span. Returns the new nodes and the next word
   number, so the stagger keeps counting across nested elements. */
function splitWords(node, start) {
  let n = start;
  const nodes = Children.toArray(node).map((child, ci) => {
    if (typeof child === "string") {
      return child
        .split(/(\s+)/)
        .filter(Boolean)
        .map((part, i) => {
          if (/^\s+$/.test(part)) return " ";
          const index = n++;
          return (
            <span key={`${ci}-${i}`} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-top">
              <motion.span className="inline-block" variants={word} custom={index}>
                {part}
              </motion.span>
            </span>
          );
        });
    }
    if (isValidElement(child) && child.type !== "br") {
      const inner = splitWords(child.props.children, n);
      n = inner.next;
      return cloneElement(child, {}, inner.nodes);
    }
    return child;
  });
  return { nodes, next: n };
}

function textOf(node) {
  return Children.toArray(node)
    .map((c) => {
      if (typeof c === "string" || typeof c === "number") return String(c);
      if (isValidElement(c)) return c.type === "br" ? " " : textOf(c.props.children);
      return "";
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}
