import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Arrow from "../components/Arrow";
import Btn from "../components/Btn";
import EventsTrack from "../components/home/EventsTrack";
import HeroStrip from "../components/home/HeroStrip";
import Marquee from "../components/home/Marquee";
import ProgramPinned from "../components/home/ProgramPinned";
import Statement from "../components/home/Statement";
import ThemeWipe from "../components/home/ThemeWipe";
import Reveal from "../components/Reveal";
import RoleCard from "../components/RoleCard";
import Section from "../components/Section";
import SplitText from "../components/SplitText";
import Tile from "../components/Tile";
import { ROLES } from "../data/content";
import { useLiveList } from "../lib/api";
import { usePage } from "../lib/page";

const PATHS = [
  ["Students", "Internships, live startup programs and mentors who have built companies. Learn by shipping real work.", "/opportunities"],
  ["Colleges", "Bring industry onto your campus with workshops, incubation support and programs that lead to placements.", "/colleges"],
  ["Startups", "Hire driven students, run campus challenges and meet the next wave of founders early.", "/startups"],
];

const BENEFITS = [
  ["Real work experience", "Internships and live projects you can point to."],
  ["Founder mentors", "Feedback from people who have built and scaled."],
  ["A portfolio that speaks", "Shipped work beats a list of courses."],
  ["A network, early", "Peers, founders and recruiters before you graduate."],
  ["Campus-to-startup access", "Direct routes into partner startups."],
  ["Startup basics", "Ideas, validation, pitching and money, in plain terms."],
];

export default function Home() {
  usePage("", null);
  const roles = useLiveList("/api/roles", "roles", ROLES);
  return (
    <>
      <ThemeWipe start="light" />
      <Section theme="dark" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
        <div className="wrap">
          <span className="eyebrow">The GenZ entrepreneurship ecosystem</span>
          <SplitText as="h1" className="disp">
            The Next Entrepreneur.
            <br />
            The Next <span className="text-o">Techie.</span>
          </SplitText>
          <div className="mt-9 flex flex-wrap items-end justify-between gap-7">
            <Reveal as="p" className="lead">
              Making GenZ the Next Enterprise. NextENT brings students, colleges and startups together through programs,
              internships and industry events.
            </Reveal>
            <div className="flex flex-wrap gap-3 max-[600px]:w-full max-[600px]:flex-col">
              <Btn to="/join" magnetic className="max-[600px]:w-full">
                Join as a student
              </Btn>
              <Btn to="/colleges" variant="secondary" magnetic className="max-[600px]:w-full">
                Partner with NextENT
              </Btn>
            </div>
          </div>
          <HeroStrip />
        </div>
      </Section>

      <Marquee />

      <Section theme="light" wipe id="why" className="sec">
        <div className="wrap">
          <span className="eyebrow">Why NextENT</span>
          <Statement />
          <p className="note mt-14">Partner colleges and startups (logos to come)</p>
          <div className="mt-4 grid grid-cols-6 gap-3 max-[900px]:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="grid h-16 place-items-center rounded-xl border border-(--ln) text-[13px] text-(--mu)">
                Partner logo
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section theme="surface" id="paths" className="sec">
        <div className="wrap">
          <span className="eyebrow">Pick your path</span>
          <SplitText>
            One ecosystem. <span className="text-o">Three ways in.</span>
          </SplitText>
          <div className="mt-14">
            {PATHS.map(([title, text, to], i) => (
              <Link
                key={title}
                to={to}
                className="path-row group relative isolate grid grid-cols-[64px_380px_minmax(0,1fr)_56px] items-center gap-10 border-t border-(--ln) py-10 max-[900px]:grid-cols-[1fr_44px] max-[900px]:gap-3"
              >
                <small className="mu">0{i + 1}</small>
                <h3 className="text-[clamp(30px,3.2vw,44px)] tracking-[-0.025em] max-[900px]:col-span-full">{title}</h3>
                <p className="mu max-[900px]:col-span-full">{text}</p>
                <span className="grid size-14 place-items-center rounded-full bg-(--fg) text-(--bg) transition-transform duration-500 ease-soft group-hover:rotate-45 group-hover:bg-ink group-hover:text-white max-[900px]:col-start-2 max-[900px]:row-start-1 max-[900px]:size-11">
                  <Arrow />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <ProgramPinned />

      <Section theme="light" id="roles" className="sec">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow">Opportunities</span>
              <SplitText>
                Open roles at <span className="text-o">startups.</span>
              </SplitText>
            </div>
            <Btn to="/opportunities" variant="secondary" magnetic>
              View all roles
            </Btn>
          </div>
          <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
            {roles.slice(0, 4).map((r, i) => (
              <Reveal key={r.id} delay={i * 0.06}>
                <RoleCard role={r} />
              </Reveal>
            ))}
          </div>
          <p className="note">Roles, companies and dates are sample content.</p>
        </div>
      </Section>

      <Section theme="orange" id="colleges" className="sec">
        <div className="wrap grid grid-cols-2 items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-10">
          <div>
            <span className="eyebrow">For colleges</span>
            <SplitText>Bring NextENT to your campus.</SplitText>
            <p className="lead mt-6 mb-7 !text-(--fg) opacity-80">
              Workshops, incubation support and industry programs your students will actually show up for.
            </p>
            <Btn to="/colleges#form" variant="ink" magnetic>
              Book a campus call
            </Btn>
          </div>
          <Reveal>
            <Tile caption="Campus workshop" image="class" className="h-[440px] max-[900px]:h-[280px]" />
          </Reveal>
        </div>
      </Section>

      <EventsTrack />

      <Section theme="dark" id="get" className="sec">
        <div className="wrap">
          <span className="eyebrow">What you get</span>
          <SplitText>
            Walk away with <span className="text-o">proof</span>, not just a certificate.
          </SplitText>
          <motion.div
            className="mt-14 grid grid-cols-2 gap-x-16 max-[700px]:grid-cols-1"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ staggerChildren: 0.07 }}
          >
            {BENEFITS.map(([title, text], i) => (
              <motion.div
                key={title}
                className="grid gap-2.5 border-t border-(--ln) py-7"
                variants={{ hidden: { opacity: 0, y: 30 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8 } } }}
              >
                <small className="text-[13px] font-medium acc-num">0{i + 1}</small>
                <h3>{title}</h3>
                <p className="mu">{text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      <Section theme="light" id="join" className="sec">
        <div className="wrap">
          <span className="eyebrow">Join NextENT</span>
          <SplitText className="disp text-[clamp(48px,9vw,132px)]">
            Making GenZ the
            <br />
            Next <span className="text-o">Enterprise.</span>
          </SplitText>
          <div className="mt-10 flex flex-wrap gap-3 max-[600px]:flex-col">
            <Btn to="/join" magnetic>
              Join as a student
            </Btn>
            <Btn to="/colleges" variant="ink" magnetic>
              Partner with us
            </Btn>
          </div>
        </div>
      </Section>
    </>
  );
}
