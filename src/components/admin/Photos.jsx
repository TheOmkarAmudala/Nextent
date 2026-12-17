import { useState } from "react";
import { pictureSrc, readFile } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { DeleteButton, Notice } from "./Bits";

const MAX = 3 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const kb = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/* The photo library. Photos picked here can be put on roles and events. */
export default function Photos({ photos, setPhotos }) {
  const { call } = useAuth();
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setNote({ bad: true, text: "Use a JPG, PNG or WebP picture." });
    if (file.size > MAX) return setNote({ bad: true, text: "Keep the picture under 3 MB." });
    setBusy(true);
    setNote(null);
    try {
      const { photo } = await call("/api/admin/photos", { method: "POST", body: await readFile(file) });
      setPhotos((list) => [photo, ...list]);
      setNote({ text: `${photo.name} is in the library. Pick it on a role or event to show it.` });
    } catch (err) {
      setNote({ bad: true, text: err.fields?.photo ?? err.message });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (photo) => {
    try {
      await call(`/api/admin/photos/${photo.id}`, { method: "DELETE" });
      setPhotos((list) => list.filter((p) => p.id !== photo.id));
      setNote({ text: `${photo.name} was deleted.` });
    } catch (err) {
      setNote({ bad: true, text: err.message });
    }
  };

  return (
    <div className="grid gap-6">
      <label className="grid min-h-[120px] cursor-pointer place-items-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-(--ln) p-5 text-center text-sm text-(--mu) transition-colors hover:border-o">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Upload a photo"
          disabled={busy}
          onChange={(e) => {
            upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <b className="font-semibold text-(--fg)">{busy ? "Uploading…" : "Upload a photo"}</b>
        <span>JPG, PNG or WebP, up to 3 MB</span>
      </label>
      <Notice note={note} />
      {photos.length ? (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 p-0" aria-label="Photos">
          {photos.map((p) => (
            <li key={p.id} className="panel grid gap-3 p-3">
              <img src={pictureSrc({ photo: `/api/photos/${p.id}` })} alt={p.name} className="aspect-[4/3] w-full rounded-xl object-cover" />
              <div className="text-sm">
                <b className="block truncate">{p.name}</b>
                <span className="text-(--mu)">{kb(p.size)}</span>
              </div>
              <DeleteButton label={p.name} onDelete={() => remove(p)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mu">No photos yet. Roles and events use the site’s own pictures until you add some.</p>
      )}
    </div>
  );
}
