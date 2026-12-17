import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { EVENTS } from "../../data/content";
import { useLiveList } from "../../lib/api";
import { useMotionPref } from "../../lib/motion-pref";
import Btn from "../Btn";
import EventCard from "../EventCard";
import Section from "../Section";
import SplitText from "../SplitText";

/* Scrolling down moves the event cards sideways while the section stays pinned.
   The section is made exactly tall enough for the cards to travel their full width. */
export default function EventsTrack() {
  const { still } = useMotionPref();
  const section = useRef(null);
  const track = useRef(null);
  const [travel, setTravel] = useState(0);
  const events = useLiveList("/api/events", "events", EVENTS).slice(0, 5);

  useLayoutEffect(() => {
    const measure = () => setTravel(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth));
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [events.length]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -travel]), { stiffness: 120, damping: 30 });
  const pinned = !still && travel > 0;

  return (
    <Section theme="soft" id="events" ref={section} style={pinned ? { height: `calc(100vh + ${travel}px)` } : undefined} className={pinned ? "" : "py-24"}>
      <div className={pinned ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden" : ""}>
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow">Events</span>
              <SplitText>
                Meet people who <span className="text-o">build.</span>
              </SplitText>
            </div>
            <Btn to="/events" variant="secondary" magnetic>
              See all events
            </Btn>
          </div>
        </div>
        <motion.div
          ref={track}
          className={`flex gap-5 px-[clamp(20px,5.5vw,80px)] ${pinned ? "w-max" : "overflow-x-auto"}`}
          style={pinned ? { x } : undefined}
        >
          {events.map((e) => (
            <EventCard key={e.id} event={e} className="w-[min(420px,80vw)]" />
          ))}
        </motion.div>
      </div>
    </Section>
  );
}
