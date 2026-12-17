import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import ChipFilter from "../components/ChipFilter";
import EventCard from "../components/EventCard";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import { EVENTS, EVENT_TYPES } from "../data/content";
import { useLiveList } from "../lib/api";
import { usePage } from "../lib/page";

export default function Events() {
  usePage("Events", "soft");
  const [type, setType] = useState("All");
  const events = useLiveList("/api/events", "events", EVENTS);
  const list = events.filter((e) => type === "All" || e.type === type);
  return (
    <Section theme="soft" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Events"
          title={
            <>
              Meet people who <span className="text-o">build.</span>
            </>
          }
          lead="Meetups, hackathons, sessions and pitch nights. Free for students unless an event says otherwise."
        />
        <Reveal className="mt-12 mb-7">
          <ChipFilter label="Event type" options={EVENT_TYPES} value={type} onChange={setType} />
        </Reveal>
        <motion.div layout className="grid grid-cols-3 gap-5 max-[1000px]:grid-cols-2 max-[640px]:grid-cols-1" data-testid="event-grid">
          <AnimatePresence mode="popLayout">
            {list.map((e) => (
              <motion.div key={e.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <EventCard event={e} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        <p className="note">Event names, dates and venues are sample content.</p>
      </div>
    </Section>
  );
}
