import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Btn from "../components/Btn";
import Reveal from "../components/Reveal";
import RoleCard from "../components/RoleCard";
import Section from "../components/Section";
import PageLoading from "../components/PageLoading";
import SplitText from "../components/SplitText";
import { ROLES, ROLE_TASKS, WHO_SHOULD_APPLY, findRole } from "../data/content";
import { useLiveItem, useLiveList } from "../lib/api";
import { usePage } from "../lib/page";
import NotFound from "./NotFound";

const HOW = [
  ["Apply in five minutes", "A short form and your resume or portfolio."],
  ["Short call with the team", "A 20 minute conversation, no trick questions."],
  ["Start building", "Join the team, meet your mentor and get your first task."],
];

export default function Role() {
  const { id } = useParams();
  const { item: role, status } = useLiveItem(`/api/roles/${encodeURIComponent(id)}`, "role", findRole(id));
  const roles = useLiveList("/api/roles", "roles", ROLES);
  usePage(role ? role.title : status === "loading" ? "Role" : "Page not found", status === "missing" ? "dark" : "light");
  const [saved, setSaved] = useState(false);
  if (status === "loading") return <PageLoading />;
  if (!role) return <NotFound />;

  const similar = roles.filter((o) => o.category === role.category && o.id !== role.id)
    .concat(roles.filter((o) => o.category !== role.category))
    .slice(0, 2);
  const facts = [
    ["Duration", role.duration || "3 months"],
    ["Stipend", role.stipend || "TBC"],
    ["Location", role.location],
    ["Work mode", role.mode],
    ["Apply by", role.applyBy || "Date TBC"],
  ];

  return (
    <Section theme="light" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <Link to="/opportunities" className="mb-7 inline-flex gap-2 text-[15px] font-medium text-(--mu) hover:text-(--fg)">
          ← All roles
        </Link>
        <div className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-16 max-[960px]:grid-cols-1 max-[960px]:gap-10">
          <div>
            <Reveal className="mb-6 flex items-center gap-5">
              <span className="grid size-16 place-items-center rounded-2xl bg-o text-xl font-semibold text-ink">{role.initials}</span>
              <div>
                <p className="text-[13px] font-medium text-(--mu)">
                  {role.company || "Startup name"} · {role.location} · {role.mode}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="tag tag-accent">New</span>
                  <span className="tag text-ink">{role.category}</span>
                </div>
              </div>
            </Reveal>
            <SplitText as="h1" className="page-title text-[clamp(40px,5vw,72px)]">
              {role.title}
            </SplitText>
            <Block title="About the role" first>
              <p className="mu whitespace-pre-line">
                {role.about ||
                  "A three month internship at a partner startup. You join a small team, get a mentor from day one and work on things that go live. The company name and details are sample content."}
              </p>
            </Block>
            <Block title="What you’ll do">
              <ul className="bullets">
                {(ROLE_TASKS[role.category] ?? []).map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Block>
            <Block title="Who should apply">
              <ul className="bullets">
                {WHO_SHOULD_APPLY.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Block>
            <Block title="How it works">
              <div className="timeline">
                {HOW.map(([h, p], i) => (
                  <div key={h}>
                    <b>{i + 1}</b>
                    <div>
                      <h3>{h}</h3>
                      <p>{p}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Block>
          </div>
          <aside className="sticky top-[100px] max-[960px]:static">
            <Reveal className="panel">
              <h3>Role details</h3>
              <dl className="mt-1 mb-6">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-(--ln) py-3.5 text-[15px]">
                    <dt className="text-(--mu)">{k}</dt>
                    <dd className="m-0">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid gap-3">
                <Btn to={`/apply?role=${role.id}`} magnetic className="w-full">
                  Apply now
                </Btn>
                <button type="button" className="btn btn-secondary w-full" aria-pressed={saved} onClick={() => setSaved((s) => !s)}>
                  {saved ? "Saved ✓" : "Save role"}
                </button>
              </div>
            </Reveal>
          </aside>
        </div>
        <div className="mt-14 border-t border-(--ln) pt-9">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
            <h2>Similar roles</h2>
            <Btn to="/opportunities" variant="secondary">
              View all roles
            </Btn>
          </div>
          <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
            {similar.map((r) => (
              <RoleCard key={r.id} role={r} />
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function Block({ title, first = false, children }) {
  return (
    <Reveal className={`py-9 ${first ? "mt-10" : "border-t border-(--ln)"}`}>
      <h2 className="mb-4 text-[clamp(24px,2.4vw,32px)] tracking-[-0.025em]">{title}</h2>
      {children}
    </Reveal>
  );
}
