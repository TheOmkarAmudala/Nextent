import { Link } from "react-router-dom";
import { useMotionPref } from "../lib/motion-pref";
import Logo from "./Logo";

const YEAR = new Date().getFullYear();

const COLUMNS = [
  { title: "Explore", links: [["/program", "Programs"], ["/opportunities", "Opportunities"], ["/events", "Events"]] },
  { title: "Partner", links: [["/colleges", "For colleges"], ["/startups", "For startups"], ["/contact", "Contact"]] },
];

export default function Footer() {
  const { still, toggleCalm } = useMotionPref();
  return (
    <footer data-theme="dark" className="th-dark themed relative z-[1] pt-20 pb-10">
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-10">
          <div>
            <Logo />
            <p className="mu mt-3 text-[13px]">The Next Entrepreneur. The Next Techie.</p>
          </div>
          <div className="flex flex-wrap gap-16">
            {COLUMNS.map((c) => (
              <div key={c.title} className="grid gap-3 text-[15px] font-medium">
                <small className="mu text-[13px]">{c.title}</small>
                {c.links.map(([to, label]) => (
                  <Link key={to} to={to} className="hover:text-o">
                    {label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="grid gap-3 text-[15px] font-medium">
              <small className="mu text-[13px]">Follow</small>
              <span>Instagram</span>
              <span>LinkedIn</span>
              <span>YouTube</span>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="mt-14 text-[clamp(80px,21vw,300px)] leading-[0.8] font-bold tracking-[-0.06em] whitespace-nowrap">
          Next<b className="text-o">ENT</b>
        </div>
        <div className="mu mt-16 flex flex-wrap justify-between gap-2 border-t border-(--ln) pt-6 text-[13px]">
          <span>© {YEAR} NextENT. All rights reserved.</span>
          <button
            type="button"
            className="cursor-pointer rounded-full border border-(--ln) px-3.5 py-1.5 text-[13px] font-medium hover:border-(--fg) hover:text-(--fg)"
            aria-pressed={still}
            onClick={toggleCalm}
          >
            Reduce motion: {still ? "on" : "off"}
          </button>
          <span>Hyderabad, India</span>
        </div>
        <p className="mu mt-4 max-w-[900px] text-xs">
          Photos are free stock from Pexels, by Atlantic Ambience, Shibraj Deb, Biyani Girls College, Fahad Puthawala, Arto
          Suraj, Swastik Arora and Molla Monir. They stand in until NextENT's own photos are ready. Roles, companies, dates and
          venues are sample content.
        </p>
      </div>
    </footer>
  );
}
