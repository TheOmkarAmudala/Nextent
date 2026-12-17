import { useEffect, useRef, useState } from "react";
import { pictureSrc } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { SelectField, TextField, useForm } from "../Form";
import { DeleteButton, Notice, PhotoField } from "./Bits";

/* The form for adding or editing one role or event. */
function ItemForm({ config, item, photos, onSaved, onCancel }) {
  const { call } = useAuth();
  const form = useForm(item ? { ...config.blank, ...item } : config.blank);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const names = config.fields.map((f) => f.name);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.validate(config.fields.filter((f) => !f.photo), ref.current)) return;
    const body = Object.fromEntries(names.map((n) => [n, form.values[n] ?? ""]));
    setBusy(true);
    setNote(null);
    try {
      const { item: saved } = await call(item ? `/api/admin/${config.path}/${item.id}` : `/api/admin/${config.path}`, {
        method: item ? "PUT" : "POST",
        body,
      });
      onSaved(saved, item ? "Changes saved." : `${saved.title} is live on the site.`);
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length) form.fail(err.fields, ref.current);
      setNote({ bad: true, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={ref} noValidate onSubmit={onSubmit} aria-label={item ? `Edit ${item.title}` : `Add ${config.noun}`} className="panel grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
      <h3 className="sm:col-span-2">{item ? `Edit ${item.title}` : `Add ${config.noun}`}</h3>
      {config.fields.map((f) => {
        const b = form.bind(f.name);
        if (f.photo) return <PhotoField key={f.name} {...b} photos={photos} />;
        if (f.options) return <SelectField key={f.name} {...b} label={f.label} options={f.options} required={f.required !== false} />;
        return <TextField key={f.name} {...b} label={f.label} required={f.required !== false} multiline={f.multiline} placeholder={f.placeholder} />;
      })}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : item ? "Save changes" : `Add ${config.noun}`}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <Notice note={note} />
      </div>
    </form>
  );
}

/* A dashboard tab that lists roles or events and adds, edits and deletes them. */
export default function Listings({ config, photos }) {
  const { call } = useAuth();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [note, setNote] = useState(null);

  useEffect(() => {
    call(`/api/${config.path}`)
      .then((data) => setItems(data[config.path]))
      .catch((err) => setNote({ bad: true, text: err.message }));
    // Load once per tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.path]);

  const saved = (item, text) => {
    setItems((list) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]));
    setEditing(null);
    setNote({ text });
  };

  const remove = async (item) => {
    try {
      await call(`/api/admin/${config.path}/${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== item.id));
      setNote({ text: `${item.title} was removed from the site.` });
    } catch (err) {
      setNote({ bad: true, text: err.message });
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="mu">{items ? `${items.length} ${items.length === 1 ? config.noun : config.plural} on the site` : "Loading…"}</p>
        {editing ? null : (
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            Add {config.noun}
          </button>
        )}
      </div>
      <Notice note={note} />
      {editing ? (
        <ItemForm
          key={editing === "new" ? "new" : editing.id}
          config={config}
          item={editing === "new" ? null : editing}
          photos={photos}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      ) : null}
      <ul className="m-0 grid list-none gap-3 p-0" aria-label={config.plural}>
        {(items ?? []).map((item) => (
          <li key={item.id} className="panel flex flex-wrap items-center gap-4 p-4">
            <img src={pictureSrc(item)} alt="" className="size-14 rounded-xl object-cover" />
            <div className="min-w-[180px] flex-1">
              <h3 className="text-lg">{item.title}</h3>
              <p className="text-[13px] text-(--mu)">{config.summary(item)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="chip" onClick={() => setEditing(item)} aria-label={`Edit ${item.title}`}>
                Edit
              </button>
              <DeleteButton label={item.title} onDelete={() => remove(item)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
