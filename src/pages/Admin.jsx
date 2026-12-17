import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Btn from "../components/Btn";
import Listings from "../components/admin/Listings";
import Photos from "../components/admin/Photos";
import Submissions, { KINDS } from "../components/admin/Submissions";
import Users from "../components/admin/Users";
import PageHero from "../components/PageHero";
import Section from "../components/Section";
import { EVENT_TYPES, ROLE_CATEGORIES, WORK_MODES } from "../data/content";
import { useAuth } from "../lib/auth";
import { usePage } from "../lib/page";
import { firstName } from "../lib/validate";

const ROLES = {
  path: "roles",
  noun: "role",
  plural: "roles",
  blank: { title: "", category: "", location: "Hyderabad", mode: "", company: "", duration: "", stipend: "", applyBy: "", about: "", photo: "" },
  fields: [
    { name: "title", label: "Role title" },
    { name: "company", label: "Startup", required: false },
    { name: "category", label: "Team", options: ROLE_CATEGORIES.filter((c) => c !== "All") },
    { name: "mode", label: "Work mode", options: WORK_MODES.filter((m) => m !== "Any mode") },
    { name: "location", label: "Location" },
    { name: "duration", label: "Duration", required: false, placeholder: "3 months" },
    { name: "stipend", label: "Stipend", required: false, placeholder: "₹10,000 a month" },
    { name: "applyBy", label: "Apply by", required: false, placeholder: "31 Jan 2027" },
    { name: "about", label: "About the role", required: false, multiline: true },
    { name: "photo", photo: true },
  ],
  summary: (r) => [r.company, r.category, r.location, r.mode].filter(Boolean).join(" · "),
};

const EVENTS = {
  path: "events",
  noun: "event",
  plural: "events",
  blank: { title: "", type: "", caption: "", about: "", date: "", venue: "", image: "stage", photo: "" },
  fields: [
    { name: "title", label: "Event name" },
    { name: "type", label: "Type", options: EVENT_TYPES.filter((t) => t !== "All") },
    { name: "date", label: "Date and time", required: false, placeholder: "24 Jan 2027, 10 AM" },
    { name: "venue", label: "Venue", required: false, placeholder: "T-Hub, Hyderabad" },
    { name: "caption", label: "One line on the card" },
    { name: "image", label: "Site picture, if no photo", options: ["stage", "hack", "class", "campus", "pitch", "workshop", "team"], required: false },
    { name: "about", label: "About the event", multiline: true },
    { name: "photo", photo: true },
  ],
  summary: (e) => [e.type, e.date, e.venue].filter(Boolean).join(" · "),
};

const TABS = [
  ["overview", "Overview"],
  ["roles", "Roles"],
  ["events", "Events"],
  ["photos", "Photos"],
  ["submissions", "Submissions"],
  ["users", "Accounts"],
];

function Overview({ go }) {
  const { call } = useAuth();
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState("");
  useEffect(() => {
    call("/api/admin/stats").then(setStats, (err) => setFailed(err.message));
    // Load once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (failed) return <p role="alert" className="font-medium text-bad">{failed}</p>;
  if (!stats) return <p className="mu">Loading…</p>;
  const tiles = [
    ["roles", "Roles live", stats.roles],
    ["events", "Events live", stats.events],
    ["submissions", "Submissions", stats.submissions],
    ["photos", "Photos", stats.photos],
    ["users", "Accounts", stats.users],
  ];
  return (
    <div className="grid gap-8">
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-4 p-0">
        {tiles.map(([tab, label, n]) => (
          <li key={tab}>
            <button type="button" onClick={() => go(tab)} className="panel grid w-full cursor-pointer gap-1 text-left transition-colors hover:border-(--fg)">
              <span className="text-[44px] leading-none font-bold tracking-[-0.04em]">{n}</span>
              <span className="text-sm font-medium text-(--mu)">{label}</span>
            </button>
          </li>
        ))}
      </ul>
      {stats.submissions ? (
        <div className="flex flex-wrap gap-2">
          {Object.entries(stats.byKind).map(([kind, n]) => (
            <span key={kind} className="tag">
              {KINDS[kind] ?? kind}: {n}
            </span>
          ))}
        </div>
      ) : null}
      <p className="note max-w-[640px]">
        Everything here is kept in the server’s memory until the database is connected, so it resets when the server restarts.
      </p>
    </div>
  );
}

export default function Admin() {
  usePage("Dashboard", "light");
  const { user, isAdmin, checking, call, logout } = useAuth();
  const [tab, setTab] = useState("overview");
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    if (!isAdmin) return;
    call("/api/admin/photos").then((data) => setPhotos(data.photos), () => {});
    // Load the library once for the photo pickers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (checking)
    return (
      <Section theme="light" className="min-h-screen pt-[150px]">
        <div className="wrap">
          <h1 className="page-title">Dashboard</h1>
          <p className="mu mt-6">Checking your log in…</p>
        </div>
      </Section>
    );
  if (!user) return <Navigate to="/login?next=/admin" replace />;

  if (!isAdmin)
    return (
      <Section theme="light" className="min-h-screen pt-[150px]">
        <div className="wrap">
          <PageHero eyebrow="Dashboard" title="This page is for the NextENT team." lead="Your account doesn’t have admin access." />
          <div className="mt-8">
            <Btn to="/">Back to home</Btn>
          </div>
        </div>
      </Section>
    );

  return (
    <Section theme="light" className="min-h-screen pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow">Dashboard</span>
            <h1 className="page-title">Hi, {firstName(user.name)}.</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn to="/" variant="secondary">
              View site
            </Btn>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
        <fieldset className="m-0 mt-10 mb-8 flex flex-wrap gap-2 border-0 border-b border-(--ln) p-0 pb-5">
          <legend className="sr-only">Dashboard sections</legend>
          {TABS.map(([key, label]) => (
            <button key={key} type="button" className="chip" aria-pressed={tab === key} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </fieldset>
        {tab === "overview" ? <Overview go={setTab} /> : null}
        {tab === "roles" ? <Listings config={ROLES} photos={photos} /> : null}
        {tab === "events" ? <Listings config={EVENTS} photos={photos} /> : null}
        {tab === "photos" ? <Photos photos={photos} setPhotos={setPhotos} /> : null}
        {tab === "submissions" ? <Submissions /> : null}
        {tab === "users" ? <Users /> : null}
      </div>
    </Section>
  );
}
