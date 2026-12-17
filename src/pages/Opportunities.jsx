import { useMemo, useState } from "react";
import ChipFilter from "../components/ChipFilter";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import RoleCard from "../components/RoleCard";
import Section from "../components/Section";
import { ROLES, ROLE_CATEGORIES, WORK_MODES } from "../data/content";
import { useLiveList } from "../lib/api";
import { usePage } from "../lib/page";

export default function Opportunities() {
  usePage("Opportunities", "light");
  const [category, setCategory] = useState("All");
  const [mode, setMode] = useState("Any mode");
  const [query, setQuery] = useState("");
  const roles = useLiveList("/api/roles", "roles", ROLES);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roles.filter(
      (r) =>
        (category === "All" || r.category === category) &&
        (mode === "Any mode" || r.mode === mode) &&
        `${r.title} ${r.location}`.toLowerCase().includes(q),
    );
  }, [roles, category, mode, query]);

  return (
    <Section theme="light" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Opportunities"
          title={
            <>
              Open roles at <span className="text-o">startups.</span>
            </>
          }
          lead="Internships at partner startups. Every role has a mentor and real work to ship."
        />
        <Reveal className="mt-12 mb-7 flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Search roles"
            placeholder="Search roles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 max-w-[360px] flex-[1_1_260px] rounded-full border border-(--ln) bg-transparent px-[18px] text-[15px] focus:border-o focus:outline-none"
          />
          <ChipFilter label="Category" options={ROLE_CATEGORIES} value={category} onChange={setCategory} />
          <ChipFilter label="Work mode" options={WORK_MODES} value={mode} onChange={setMode} />
        </Reveal>
        <p className="mb-5 text-sm text-(--mu)" aria-live="polite" data-testid="role-count">
          {list.length} {list.length === 1 ? "role" : "roles"}
        </p>
        <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
          {list.length ? (
            list.map((r) => <RoleCard key={r.id} role={r} />)
          ) : (
            <div className="col-span-full rounded-[20px] border border-dashed border-(--ln) p-12 text-center text-(--mu)">
              No roles match. Try another filter.
            </div>
          )}
        </div>
        <p className="note">Roles, companies and dates are sample content.</p>
      </div>
    </Section>
  );
}
