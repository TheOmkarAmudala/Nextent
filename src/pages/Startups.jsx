import { AltRow, FormSection } from "../components/Blocks";
import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SimpleForm from "../components/SimpleForm";
import SplitText from "../components/SplitText";
import { usePage } from "../lib/page";

const WAYS = [
  ["Hire interns", "Post a role and meet students who have already shipped work in our programs.", "team"],
  ["Run a campus challenge", "Set a real problem and let student teams compete to solve it.", "hack"],
  ["Speak or sponsor", "Share what you build at meetups and pitch nights across campuses.", "stage"],
];

export default function Startups() {
  usePage("For startups", "dark");
  return (
    <>
      <Section theme="dark" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
        <div className="wrap">
          <PageHero
            eyebrow="For startups"
            title={
              <>
                Meet the next wave of <span className="text-o">builders.</span>
              </>
            }
            lead="Hire driven students, run campus challenges and get in front of future founders early."
          />
          <Reveal className="mt-8 flex flex-wrap gap-3">
            <Btn to="/startups#form" magnetic>
              Partner with NextENT
            </Btn>
            <Btn to="/opportunities" variant="secondary" magnetic>
              See live roles
            </Btn>
          </Reveal>
        </div>
      </Section>
      <Section theme="light" className="sec">
        <div className="wrap">
          <span className="eyebrow">Ways to work with us</span>
          <SplitText>
            Pick what fits your <span className="text-o">stage.</span>
          </SplitText>
          <div className="mt-6">
            {WAYS.map(([title, text, image], i) => (
              <AltRow key={title} index={i} label={`0${i + 1}`} title={title} text={text} caption={title} image={image} />
            ))}
          </div>
        </div>
      </Section>
      <Section theme="surface" id="form" className="sec scroll-mt-10">
        <FormSection
          eyebrow="Partner with NextENT"
          title={
            <SplitText>
              Tell us what you <span className="text-o">need.</span>
            </SplitText>
          }
          lead="Our partnerships team would reply within two working days."
        >
          <SimpleForm
            kind="startup"
            label="Partner with NextENT"
            submitLabel="Send"
            fields={[
              { name: "company", label: "Company" },
              { name: "site", label: "Website", type: "url", placeholder: "https://", required: false },
              { name: "name", label: "Your name" },
              { name: "email", label: "Work email", type: "email" },
              { name: "want", label: "I’m interested in", chips: ["Hiring interns", "Campus challenge", "Speaking", "Sponsoring events"] },
              { name: "team", label: "Team size", options: ["1 to 10", "11 to 50", "51 to 200", "200+"] },
              { name: "city", label: "City" },
              { name: "msg", label: "Anything else?", multiline: true, required: false },
            ]}
            success={(v) => ({
              title: "Thanks, we’ll be in touch.",
              body: `Our partnerships team would contact ${v.company} to talk about ${v.want || "working together"}.`,
              actions: (
                <div className="flex flex-wrap gap-3">
                  <Btn to="/opportunities">See open roles</Btn>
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
