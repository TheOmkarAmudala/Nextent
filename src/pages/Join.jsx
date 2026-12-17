import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SimpleForm from "../components/SimpleForm";
import { YEARS } from "../data/content";
import { usePage } from "../lib/page";
import { firstName } from "../lib/validate";

export default function Join() {
  usePage("Join", "light");
  return (
    <Section theme="light" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Join NextENT"
          title={
            <>
              Making GenZ the <span className="text-o">Next Enterprise.</span>
            </>
          }
          lead="Get new roles, events and program intakes before anyone else. Free for students."
        />
        <Reveal className="panel mt-12 max-w-[760px]">
          <SimpleForm
            kind="join"
            label="Join NextENT"
            submitLabel="Join NextENT"
            fields={[
              { name: "name", label: "Full name" },
              { name: "email", label: "Email", type: "email", placeholder: "you@college.edu" },
              { name: "college", label: "College" },
              { name: "year", label: "Year of study", options: YEARS },
              { name: "want", label: "What are you looking for?", chips: ["Internships", "Events", "The program", "Start a company"] },
            ]}
            success={(v) => ({
              title: `Welcome to NextENT, ${firstName(v.name)}.`,
              body: "You’re on the list for new roles, events and the next program intake.",
              actions: (
                <div className="flex flex-wrap gap-3">
                  <Btn to="/opportunities">Browse roles</Btn>
                  <Btn to="/events" variant="secondary">
                    See events
                  </Btn>
                </div>
              ),
            })}
          />
        </Reveal>
      </div>
    </Section>
  );
}
