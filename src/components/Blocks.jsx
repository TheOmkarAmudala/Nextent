import Reveal from "./Reveal";
import Tile from "./Tile";

/* Three numbered points side by side. */
export function Three({ items, className = "mt-12" }) {
  return (
    <div className={`grid grid-cols-3 gap-5 max-[800px]:grid-cols-1 ${className}`}>
      {items.map(([title, text], i) => (
        <Reveal key={title} delay={i * 0.08} className="grid content-start gap-2.5 border-t border-(--ln) pt-6">
          <small className="text-[13px] font-medium acc-num">0{i + 1}</small>
          <h3>{title}</h3>
          <p className="mu">{text}</p>
        </Reveal>
      ))}
    </div>
  );
}

/* Text and a photo side by side, swapping sides on every other row. */
export function AltRow({ index, label, title, text, caption, image }) {
  const flip = index % 2 === 1;
  return (
    <div className="grid grid-cols-2 items-center gap-16 border-t border-(--ln) py-14 max-[860px]:grid-cols-1 max-[860px]:gap-7">
      <Reveal className={flip ? "min-[861px]:order-2" : ""}>
        <small className="mu">{label}</small>
        <h3 className="mt-3 mb-3.5 text-[clamp(28px,3vw,40px)]">{title}</h3>
        <p className="mu">{text}</p>
      </Reveal>
      <Reveal className="max-[860px]:order-first">
        <Tile caption={caption} image={image} className="h-[380px] max-[860px]:h-[260px]" />
      </Reveal>
    </div>
  );
}

export function FormSection({ eyebrow, title, lead, children }) {
  return (
    <div className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,480px)] items-start gap-16 max-[960px]:grid-cols-1 max-[960px]:gap-10">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        {title}
        <Reveal as="p" className="lead mt-5">
          {lead}
        </Reveal>
      </div>
      <Reveal className="panel">{children}</Reveal>
    </div>
  );
}
