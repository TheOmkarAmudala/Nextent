import { AltRow, Three } from "../components/Blocks";
import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import SplitText from "../components/SplitText";
import { PROGRAM_STEPS } from "../data/content";
import { usePage } from "../lib/page";

const FAQ = [
  ["Who can apply?", "Students from any college, branch or year. You don’t need a startup idea to join."],
  ["Do I need to know how to code?", "No. Teams need designers, writers, sellers and organisers as much as developers."],
  ["What do I get at the end?", "A shipped project, a demo day pitch, feedback from founders and routes into partner startups."],
  ["Is it online or in person?", "Mostly in person in Hyderabad, with some online sessions. Details TBC."],
];

export default function Program() {
  usePage("The program", "dark");
  return (
    <>
      <Section theme="dark" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
        <div className="wrap">
          <PageHero
            eyebrow="The program"
            title={
              <>
                Learn it. Build it. <span className="text-o">Pitch it.</span>
              </>
            }
            lead="A semester-long program that takes students from first idea to demo day, with founders as mentors."
          />
          <Reveal className="mt-8">
            <Btn to="/apply?track=program" magnetic>
              Apply to the next cohort
            </Btn>
          </Reveal>
        </div>
      </Section>
      <Section theme="light" className="sec">
        <div className="wrap">
          <span className="eyebrow">Four stages</span>
          <SplitText>
            What happens, <span className="text-o">week by week.</span>
          </SplitText>
          <div className="mt-6">
            {PROGRAM_STEPS.map((s, i) => (
              <AltRow key={s.title} index={i} label={`Stage ${i + 1}`} title={s.title} text={s.text} caption={s.caption} image={s.image} />
            ))}
          </div>
        </div>
      </Section>
      <Section theme="surface" className="sec">
        <div className="wrap">
          <span className="eyebrow">The format</span>
          <Three
            className="mt-2"
            items={[
              ["Length", "One semester. Exact dates TBC."],
              ["Time", "About 6 to 8 hours a week, mostly weekends."],
              ["Cost", "Fee details TBC. Scholarships planned."],
            ]}
          />
          <Reveal className="faq mt-[72px]">
            <h2 className="mb-6">Questions</h2>
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p className="mu mt-3 max-w-[720px]">{a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </Section>
      <Section theme="orange" className="sec">
        <div className="wrap">
          <SplitText className="disp text-[clamp(44px,7vw,96px)]">Your first company starts here.</SplitText>
          <Reveal className="mt-9">
            <Btn to="/apply?track=program" variant="ink" magnetic>
              Apply to the next cohort
            </Btn>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
