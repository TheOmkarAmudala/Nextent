import express, { Router } from "express";
import { PROGRAM_ROLE } from "../data/catalog.js";
import { checkCv, FORMS } from "../lib/forms.js";
import { oneOf, validate } from "../lib/validate.js";

const invalid = (res, fields) => res.status(400).json({ error: "invalid", fields });

/* Saves a checked form and answers with the reference the visitor sees. */
async function save(store, res, kind, values) {
  const record = await store.addSubmission(kind, values);
  res.status(201).json({ ok: true, id: record.id, reference: record.reference });
}

function simple(store, kind, schema) {
  return async (req, res) => {
    const { values, errors, ok } = validate(schema, req.body);
    if (!ok) return invalid(res, errors);
    await save(store, res, kind, values);
  };
}

export function formRoutes(store) {
  const router = Router();
  const small = express.json({ limit: "64kb" });
  /* The application can carry a resume of up to 5 MB, which grows by a third as base64. */
  const large = express.json({ limit: "8mb" });

  router.post("/applications", large, async (req, res) => {
    /* The role has to be one that is listed right now, since the dashboard can add and remove them. */
    const titles = (await store.listRoles()).map((r) => r.title);
    const schema = { ...FORMS.application, role: oneOf([...titles, PROGRAM_ROLE]) };
    const { values, errors } = validate(schema, req.body);
    const cv = checkCv(req.body?.cv);
    if (!cv.ok) errors.cv = cv.error;
    if (Object.keys(errors).length) return invalid(res, errors);
    const file = cv.file ? { name: cv.file.name, type: cv.file.type, size: cv.file.size } : null;
    await save(store, res, "application", { ...values, cv: file });
  });

  router.post("/events/:id/registrations", small, async (req, res) => {
    const event = await store.getEvent(req.params.id);
    if (!event) return res.status(404).json({ error: "not_found" });
    const { values, errors, ok } = validate(FORMS.registration, req.body);
    if (!ok) return invalid(res, errors);
    await save(store, res, "registration", { ...values, eventId: event.id, eventTitle: event.title });
  });

  router.post("/signups", small, simple(store, "signup", FORMS.signup));
  router.post("/enquiries/college", small, simple(store, "college", FORMS.college));
  router.post("/enquiries/startup", small, simple(store, "startup", FORMS.startup));
  router.post("/messages", small, simple(store, "contact", FORMS.contact));

  return router;
}
