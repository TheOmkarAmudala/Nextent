import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import SplitText from "./SplitText";

/* The top of an inner page: optional back link, eyebrow, big title and a lead line. */
export default function PageHero({ eyebrow, title, lead, back, titleClass = "", children }) {
  return (
    <>
      {back ? (
        <Link to={back.to} className="mb-7 inline-flex items-center gap-2 text-[15px] font-medium text-(--mu) hover:text-(--fg)">
          ← {back.label}
        </Link>
      ) : null}
      {eyebrow ? (
        <div>
          <span className="eyebrow">{eyebrow}</span>
        </div>
      ) : null}
      <SplitText as="h1" className={`page-title ${titleClass}`}>
        {title}
      </SplitText>
      {lead ? (
        <Reveal as="p" className="lead mt-6">
          {lead}
        </Reveal>
      ) : null}
      {children}
    </>
  );
}
