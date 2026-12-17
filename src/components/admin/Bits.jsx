import { useId, useState } from "react";
import { pictureSrc } from "../../lib/api";

/* A delete button that asks once before it deletes. */
export function DeleteButton({ label, onDelete }) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" className="chip" onClick={() => setAsking(true)} aria-label={`Delete ${label}`}>
        Delete
      </button>
    );
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium">Delete {label}?</span>
      <button type="button" className="chip border-bad text-bad" onClick={onDelete}>
        Yes, delete
      </button>
      <button type="button" className="chip" onClick={() => setAsking(false)}>
        Keep it
      </button>
    </span>
  );
}

/* A one line note after a save or a problem. */
export function Notice({ note }) {
  if (!note) return null;
  if (note.bad)
    return (
      <p role="alert" className="text-[14px] font-medium text-bad">
        {note.text}
      </p>
    );
  return <output className="block text-[14px] font-medium text-o-deep">{note.text}</output>;
}

/* Picks a photo from the dashboard's library, with a small preview. */
export function PhotoField({ value, onChange, photos, error }) {
  const id = useId();
  return (
    <div className="field sm:col-span-2" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        <span className="text-sm font-medium">
          Photo <em>(optional, from the Photos tab)</em>
        </span>
      </label>
      <div className="flex items-center gap-3">
        <select id={id} name="photo" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="flex-1">
          <option value="">No photo, use the site’s picture</option>
          {photos.map((p) => (
            <option key={p.id} value={`/api/photos/${p.id}`}>
              {p.name}
            </option>
          ))}
        </select>
        {value ? <img src={pictureSrc({ photo: value })} alt="" className="size-12 rounded-lg object-cover" /> : null}
      </div>
      {error ? (
        <small role="alert" className="text-[13px] text-bad">
          {error}
        </small>
      ) : null}
    </div>
  );
}

export const shortDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
