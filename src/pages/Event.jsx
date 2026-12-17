import { useParams } from "react-router-dom";
import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SimpleForm from "../components/SimpleForm";
import PageLoading from "../components/PageLoading";
import { YEARS, findEvent } from "../data/content";
import { pictureSrc, useLiveItem } from "../lib/api";
import { usePage } from "../lib/page";
import { firstName } from "../lib/validate";
import NotFound from "./NotFound";

const AGENDA = [
  ["Doors open", "Check in and meet other students."],
  ["Main session", "Talks, building time or pitches, depending on the event."],
  ["Open conversations", "Time to talk with founders and mentors."],
];

export default function Event() {
  const { id } = useParams();
  const { item: event, status } = useLiveItem(`/api/events/${encodeURIComponent(id)}`, "event", findEvent(id));
  usePage(event ? event.title : status === "loading" ? "Event" : "Page not found", status === "missing" ? "dark" : "soft");
  if (status === "loading") return <PageLoading theme="soft" />;
  if (!event) return <NotFound />;

  return (
    <Section theme="soft" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero back={{ to: "/events", label: "All events" }} eyebrow={event.type} title={event.title} />
        <Reveal className="group relative mt-10 h-[clamp(260px,52vh,560px)] overflow-hidden rounded-3xl">
          <img src={pictureSrc(event)} alt={event.caption} className="absolute inset-0 size-full object-cover transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent to-55%" />
          <div className="absolute inset-x-7 bottom-6 z-[1] flex flex-wrap gap-2.5 text-white">
            {[event.date || "Date TBC", event.venue || "Venue TBC · Hyderabad", "Free for students"].map((t) => (
              <span key={t} className="rounded-full bg-ink/60 px-3.5 py-2 text-sm font-medium">
                {t}
              </span>
            ))}
          </div>
        </Reveal>
        <div className="mt-14 grid grid-cols-[minmax(0,1fr)_400px] items-start gap-16 max-[960px]:grid-cols-1 max-[960px]:gap-10">
          <div>
            <Reveal className="pb-9">
              <h2 className="mb-4 text-[clamp(24px,2.4vw,32px)]">About</h2>
              <p className="mu whitespace-pre-line">{event.about} Bring your college ID. Seats are limited, so registering early helps us plan.</p>
            </Reveal>
            <Reveal className="border-t border-(--ln) py-9">
              <h2 className="mb-4 text-[clamp(24px,2.4vw,32px)]">Agenda</h2>
              <div className="timeline">
                {AGENDA.map(([h, p], i) => (
                  <div key={h}>
                    <b>{i + 1}</b>
                    <div>
                      <h3>{h}</h3>
                      <p>{p}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal className="border-t border-(--ln) py-9">
              <h2 className="mb-4 text-[clamp(24px,2.4vw,32px)]">Who it’s for</h2>
              <ul className="bullets">
                <li>College students from any branch or year</li>
                <li>Anyone curious about startups, no experience needed</li>
              </ul>
            </Reveal>
          </div>
          <aside id="register" className="sticky top-[100px] scroll-mt-28 max-[960px]:static">
            <div className="panel">
              <h3 className="mb-1.5">Register</h3>
              <p className="mu mb-5 text-[15px]">Student pass · Free</p>
              <SimpleForm
                kind="event"
                extra={{ eventId: event.id }}
                label="Event registration"
                oneColumn
                fullWidthButton
                submitLabel="Register for free"
                fields={[
                  { name: "name", label: "Full name" },
                  { name: "email", label: "Email", type: "email", placeholder: "you@college.edu" },
                  { name: "college", label: "College" },
                  { name: "year", label: "Year of study", options: YEARS },
                ]}
                success={(v) => ({
                  title: `You’re in, ${firstName(v.name)}.`,
                  body: `We’ve saved a student pass for ${event.title}. A confirmation email with the date and venue would follow.`,
                  actions: (
                    <div className="flex flex-wrap gap-3">
                      <Btn to="/events">See more events</Btn>
                      <Btn to="/" variant="secondary">
                        Back to home
                      </Btn>
                    </div>
                  ),
                })}
              />
            </div>
          </aside>
        </div>
      </div>
    </Section>
  );
}
