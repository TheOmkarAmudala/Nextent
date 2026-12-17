import Section from "./Section";

/* Shown while a role or event added from the dashboard loads from the server. */
export default function PageLoading({ theme = "light" }) {
  return (
    <Section theme={theme} className="min-h-screen pt-[150px]">
      <div className="wrap">
        <output className="block text-lg text-(--mu)">Loading…</output>
      </div>
    </Section>
  );
}
