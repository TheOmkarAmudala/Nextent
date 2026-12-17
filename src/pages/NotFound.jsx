import Btn from "../components/Btn";
import PageHero from "../components/PageHero";
import Section from "../components/Section";
import { usePage } from "../lib/page";

export default function NotFound() {
  usePage("Page not found", "dark");
  return (
    <Section theme="dark" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Page not found"
          title={
            <>
              This page isn’t <span className="text-o">built yet.</span>
            </>
          }
          lead="It may have moved, or it’s still on the drawing board."
        />
        <div className="mt-8">
          <Btn to="/">Back to home</Btn>
        </div>
      </div>
    </Section>
  );
}
