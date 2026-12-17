import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { DeleteButton, Notice, shortDate } from "./Bits";

export const KINDS = {
  application: "Applications",
  registration: "Event passes",
  signup: "Sign ups",
  college: "College enquiries",
  startup: "Startup enquiries",
  contact: "Messages",
};

const LABELS = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  college: "College",
  year: "Year",
  city: "City",
  role: "Role",
  link: "Link",
  why: "Why",
  hours: "Hours a week",
  start: "Can start",
  want: "Wants",
  company: "Company",
  site: "Website",
  team: "Team size",
  size: "Campus size",
  who: "Who",
  msg: "Message",
  eventTitle: "Event",
};

const show = (key, value) => {
  if (key === "cv") return value ? `${value.name} (${Math.round(value.size / 1024)} KB, file not kept yet)` : "";
  return String(value ?? "");
};

/* Everything people sent through the site's forms. */
export default function Submissions() {
  const { call } = useAuth();
  const [kind, setKind] = useState("");
  const [items, setItems] = useState(null);
  const [note, setNote] = useState(null);

  useEffect(() => {
    call(`/api/admin/submissions${kind ? `?kind=${kind}` : ""}`)
      .then((data) => setItems(data.submissions))
      .catch((err) => setNote({ bad: true, text: err.message }));
    // Reload when the filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  const remove = async (s) => {
    try {
      await call(`/api/admin/submissions/${s.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== s.id));
      setNote({ text: `${s.reference} was deleted.` });
    } catch (err) {
      setNote({ bad: true, text: err.message });
    }
  };

  return (
    <div className="grid gap-6">
      <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">Show</legend>
        {[["", "Everything"], ...Object.entries(KINDS)].map(([key, label]) => (
          <button
            key={key || "all"}
            type="button"
            className="chip"
            aria-pressed={kind === key}
            onClick={() => {
              if (key === kind) return;
              setItems(null);
              setKind(key);
            }}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <Notice note={note} />
      {items === null ? <p className="mu">Loading…</p> : null}
      {items?.length === 0 ? <p className="mu">Nothing here yet.</p> : null}
      <ul className="m-0 grid list-none gap-3 p-0" aria-label="Submissions">
        {(items ?? []).map((s) => (
          <li key={s.id} className="panel grid gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag tag-accent">{KINDS[s.kind] ?? s.kind}</span>
                <b>{s.reference}</b>
                <span className="text-[13px] text-(--mu)">{shortDate(s.createdAt)}</span>
              </div>
              <DeleteButton label={s.reference} onDelete={() => remove(s)} />
            </div>
            <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-5 gap-y-1.5 text-sm">
              {Object.entries(s.data)
                .filter(([key, value]) => key !== "eventId" && show(key, value))
                .map(([key, value]) => (
                  <div key={key} className="contents">
                    <dt className="text-(--mu)">{LABELS[key] ?? (key === "cv" ? "Resume" : key)}</dt>
                    <dd className="m-0 break-words whitespace-pre-line">{show(key, value)}</dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
