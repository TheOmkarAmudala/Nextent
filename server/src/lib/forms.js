import {
  CAMPUS_SIZES,
  CONTACT_WHO,
  HOURS,
  JOIN_WANTS,
  PROGRAM_ROLE,
  START_WHEN,
  STARTUP_WANTS,
  TEAM_SIZES,
  YEARS,
} from "../data/catalog.js";
import { anyOf, email, oneOf, tel, text, url } from "./validate.js";

const LONG = 3000;

/* What each form on the site sends. Unknown fields are dropped. */
export const FORMS = {
  application: {
    name: text(),
    email: email(),
    phone: tel(),
    college: text(160),
    year: oneOf(YEARS),
    city: text(),
    /* Checked against the roles listed at the time; see routes/forms.js. */
    role: oneOf([PROGRAM_ROLE]),
    link: url({ required: false }),
    why: text(LONG),
    hours: oneOf(HOURS),
    start: oneOf(START_WHEN),
  },
  registration: {
    name: text(),
    email: email(),
    college: text(160),
    year: oneOf(YEARS),
  },
  signup: {
    name: text(),
    email: email(),
    college: text(160),
    year: oneOf(YEARS),
    want: anyOf(JOIN_WANTS),
  },
  college: {
    name: text(),
    role: text(),
    college: text(160),
    email: email(),
    phone: tel(),
    city: text(),
    size: oneOf(CAMPUS_SIZES),
    msg: text(LONG, { required: false }),
  },
  startup: {
    company: text(160),
    site: url({ required: false }),
    name: text(),
    email: email(),
    want: anyOf(STARTUP_WANTS),
    team: oneOf(TEAM_SIZES),
    city: text(),
    msg: text(LONG, { required: false }),
  },
  contact: {
    name: text(),
    email: email(),
    who: oneOf(CONTACT_WHO),
    msg: text(LONG),
  },
};

/* The resume upload on the application form: a small JSON object with the file as base64. */
export const CV_TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};
export const CV_MAX_BYTES = 5 * 1024 * 1024;

export function checkCv(cv) {
  if (cv === undefined || cv === null || cv === "") return { ok: true, file: null };
  if (typeof cv !== "object" || typeof cv.name !== "string" || typeof cv.data !== "string") {
    return { ok: false, error: "Upload the file again" };
  }
  const ext = cv.name.split(".").pop()?.toLowerCase();
  if (!CV_TYPES[ext]) return { ok: false, error: "Use a PDF or Word file" };
  const bytes = Buffer.from(cv.data, "base64");
  if (!bytes.length) return { ok: false, error: "Upload the file again" };
  if (bytes.length > CV_MAX_BYTES) return { ok: false, error: "Keep the file under 5 MB" };
  return { ok: true, file: { name: cv.name.slice(0, 200), type: CV_TYPES[ext], size: bytes.length, bytes } };
}
