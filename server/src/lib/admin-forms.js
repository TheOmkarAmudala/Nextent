import { EVENT_TYPES, ROLE_CATEGORIES, WORK_MODES } from "../data/catalog.js";
import { MESSAGES, oneOf, text } from "./validate.js";

const LONG = 3000;
const optional = (max) => text(max, { required: false });

/* The fields the dashboard can set on a role and on an event. */
export const ROLE_FIELDS = {
  title: text(120),
  category: oneOf(ROLE_CATEGORIES.filter((c) => c !== "All")),
  location: text(),
  mode: oneOf(WORK_MODES.filter((m) => m !== "Any mode")),
  company: optional(120),
  duration: optional(60),
  stipend: optional(60),
  applyBy: optional(60),
  about: optional(LONG),
  photo: optional(300),
};

export const EVENT_IMAGES = ["stage", "hack", "class", "campus", "pitch", "workshop", "team"];

export const EVENT_FIELDS = {
  title: text(120),
  type: oneOf(EVENT_TYPES.filter((t) => t !== "All")),
  caption: text(160),
  about: text(LONG),
  date: optional(60),
  venue: optional(160),
  image: oneOf(EVENT_IMAGES, { required: false }),
  photo: optional(300),
};

/* A photo is either empty or one the dashboard uploaded to this server. */
export const PHOTO_PATH = /^\/api\/photos\/[a-f0-9-]{36}$/;

export function checkPhotoField(values, errors) {
  if (values.photo && !PHOTO_PATH.test(values.photo)) errors.photo = MESSAGES.choice;
}

export const PHOTO_TYPES = { "image/jpeg": [0xff, 0xd8], "image/png": [0x89, 0x50], "image/webp": [0x52, 0x49] };
export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

/* Checks an uploaded picture: { name, type, data base64 }. */
export function checkPhoto(input) {
  if (!input || typeof input !== "object" || typeof input.data !== "string" || typeof input.type !== "string") {
    return { ok: false, error: "Upload the picture again" };
  }
  const magic = PHOTO_TYPES[input.type];
  if (!magic) return { ok: false, error: "Use a JPG, PNG or WebP picture" };
  const bytes = Buffer.from(input.data, "base64");
  if (!bytes.length) return { ok: false, error: "Upload the picture again" };
  if (bytes.length > PHOTO_MAX_BYTES) return { ok: false, error: "Keep the picture under 3 MB" };
  if (bytes[0] !== magic[0] || bytes[1] !== magic[1]) return { ok: false, error: "That file isn’t a picture" };
  const name = String(input.name ?? "photo").slice(0, 120);
  return { ok: true, photo: { name, type: input.type, size: bytes.length, bytes } };
}
