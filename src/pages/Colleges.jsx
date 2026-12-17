import Btn from "../components/Btn";
import { FormSection, Three } from "../components/Blocks";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SimpleForm from "../components/SimpleForm";
import SplitText from "../components/SplitText";
import Tile from "../components/Tile";
import { usePage } from "../lib/page";

const PLAN = [
  ["Campus call", "We learn about your students and what they need."],
  ["Plan the semester", "Pick workshops, events and programs that fit your calendar."],
  ["Run it together", "We bring the founders, mentors and startups."],
  ["Track the results", "Projects shipped, internships and teams started."],
];

export default function Colleges() {
  usePage("For colleges", "orange");
  return (
    <>
      <Section theme="orange" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
        <div className="wrap grid grid-cols-2 items-end gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-10">
          <div>
            <PageHero eyebrow="For colleges" title="Bring NextENT to your campus." />
            <Reveal as="p" className="lead mt-6 mb-7 !text-(--fg) opacity-80">
              Workshops, incubation support and industry programs your students will actually show up for.
            </Reveal>
            <Btn to="/colleges#form" variant="ink" magnetic>
              Book a campus call
            </Btn>
          </div>
          <Reveal>
            <Tile caption="Campus workshop" image="class" className="h-[440px] max-[900px]:h-[280px]" />
          </Reveal>
        </div>
      </Section>
      <Section theme="light" className="sec">
        <div className="wrap">
          <span className="eyebrow">What we bring</span>
          <SplitText>
            Industry, <span className="text-o">on campus.</span>
          </SplitText>
          <Three
            items={[
              ["Founder workshops", "Hands-on sessions run by people who have built companies."],
              ["Incubation support", "Help for student teams with ideas worth building."],
              ["Internship routes", "Direct access to roles at partner startups."],
            ]}
          />
        </div>
      </Section>
      <Section theme="surface" className="sec">
        <div className="wrap">
          <span className="eyebrow">How it works</span>
          <SplitText>
            From first call to <span className="text-o">first cohort.</span>
          </SplitText>
          <Reveal className="timeline mt-10 max-w-[760px]">
            {PLAN.map(([h, p], i) => (
              <div key={h}>
                <b>{i + 1}</b>
                <div>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </Section>
      <Section theme="dark" id="form" className="sec scroll-mt-10">
        <FormSection
          eyebrow="Book a campus call"
          title={
            <SplitText>
              Let’s plan a semester <span className="text-o">together.</span>
            </SplitText>
          }
          lead="Tell us about your college. Our campus team would reply within two working days."
        >
          <SimpleForm
            kind="college"
            label="Book a campus call"
            submitLabel="Book a campus call"
            fields={[
              { name: "name", label: "Your name" },
              { name: "role", label: "Designation", placeholder: "For example, Placement Officer" },
              { name: "college", label: "College", wide: true },
              { name: "email", label: "Email", type: "email" },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "city", label: "City" },
              { name: "size", label: "Students on campus", options: ["Under 1,000", "1,000 to 5,000", "5,000 to 10,000", "Over 10,000"] },
              { name: "msg", label: "Anything we should know?", multiline: true, required: false },
            ]}
            success={(v) => ({
              title: "Thanks, we’ll be in touch.",
              body: `Our campus team would reach out to ${v.college} within two working days to set up a call.`,
              actions: (
                <div className="flex flex-wrap gap-3">
                  <Btn to="/program">See the program</Btn>
                  <Btn to="/" variant="secondary">
                    Back to home
                  </Btn>
                </div>
              ),
            })}
          />
        </FormSection>
      </Section>
    </>
  );
}
