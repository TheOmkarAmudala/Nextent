import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SimpleForm from "../components/SimpleForm";
import { usePage } from "../lib/page";
import { firstName } from "../lib/validate";

export default function Contact() {
  usePage("Contact", "surface");
  return (
    <Section theme="surface" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Contact"
          title={
            <>
              Say <span className="text-o">hello.</span>
            </>
          }
          lead="Questions about programs, partnerships or events. We read everything."
        />
        <Reveal className="panel mt-12 max-w-[760px]">
          <SimpleForm
            kind="contact"
            label="Contact NextENT"
            submitLabel="Send message"
            fields={[
              { name: "name", label: "Full name" },
              { name: "email", label: "Email", type: "email" },
              { name: "who", label: "I am", options: ["A student", "From a college", "From a startup", "Something else"], wide: true },
              { name: "msg", label: "Message", multiline: true },
            ]}
            success={(v) => ({
              title: "Message received.",
              body: `Thanks, ${firstName(v.name)}. Someone from the team would reply by email.`,
              actions: (
                <Btn to="/" variant="secondary">
                  Back to home
                </Btn>
              ),
            })}
          />
        </Reveal>
      </div>
    </Section>
  );
}
