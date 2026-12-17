import { useEffect, useState } from "react";
import { IMG } from "../data/images";

/* The live API runs on Render's free plan, which sleeps when idle. Its first answer
   after a nap can take close to a minute, so requests wait that long before giving up.
   Its address comes from VITE_API_URL, set in .env.production and .env.development. */
const TIMEOUT = 70_000;

export const apiBase = () => String(import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const PATHS = {
  apply: () => "/api/applications",
  event: ({ eventId }) => `/api/events/${encodeURIComponent(eventId)}/registrations`,
  join: () => "/api/signups",
  college: () => "/api/enquiries/college",
  startup: () => "/api/enquiries/startup",
  contact: () => "/api/messages",
};

const MESSAGES = {
  offline: "We couldn’t reach the server. Check your connection and try again.",
  invalid: "Some details need another look.",
  too_many_requests: "That’s a lot of tries. Wait a few minutes, then send again.",
  too_large: "That file is too big. Keep it under 5 MB.",
  server: "Something went wrong on our side. Try again in a moment.",
  wrong_login: "That email and password don’t match.",
  taken: "That email already has an account. Log in instead.",
  unauthorized: "Your session has ended. Log in again.",
  forbidden: "This needs an admin account.",
  not_found: "That isn’t there any more.",
};

/* A send that didn't go through. fields holds the server's message for each field. */
export class SendError extends Error {
  constructor(code, fields = {}) {
    super(MESSAGES[code] ?? MESSAGES.server);
    this.code = code;
    this.fields = fields;
  }
}

/* Calls the API. token, when given, is sent as the log in. */
export async function request(path, { method = "GET", body, signal, token } = {}) {
  const timeout = AbortSignal.timeout(TIMEOUT);
  let res;
  try {
    res = await fetch(apiBase() + path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new SendError("offline");
  }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 429) throw new SendError("too_many_requests");
  if (res.status === 413) throw new SendError("too_large");
  if (res.status === 400 && data.error === "invalid") throw new SendError("invalid", data.fields ?? {});
  if (res.status === 409) throw new SendError("taken", data.fields ?? {});
  if (res.status === 401) throw new SendError(data.error === "wrong_login" ? "wrong_login" : "unauthorized");
  if (res.status === 403) throw new SendError("forbidden");
  throw new SendError(res.status === 404 ? "not_found" : "server");
}

/* Sends one of the site's forms and answers with { ok, reference }. */
export function submitForm(kind, data, extra = {}) {
  return request(PATHS[kind](extra), { method: "POST", body: data });
}

/* Wakes the API as soon as someone opens the site, so their first form goes quickly. */
export function warmUp() {
  request("/api/health").catch(() => {});
}

/* Shows the bundled list straight away, then swaps in the API's copy when it arrives. */
export function useLiveList(path, key, initial) {
  const [list, setList] = useState(initial);
  useEffect(() => {
    const ctl = new AbortController();
    request(path, { signal: ctl.signal })
      .then((data) => Array.isArray(data[key]) && setList(data[key]))
      .catch(() => {});
    return () => ctl.abort();
  }, [path, key]);
  return list;
}

/* Shows one role or event. The bundled copy shows at once when there is one; the API's
   copy replaces it, and covers roles and events added from the dashboard. */
export function useLiveItem(path, key, local) {
  const [found, setFound] = useState(null);
  useEffect(() => {
    const ctl = new AbortController();
    request(path, { signal: ctl.signal })
      .then((data) => setFound({ path, item: data[key], status: "ready" }))
      .catch((err) => {
        if (ctl.signal.aborted) return;
        if (err.code === "not_found") setFound({ path, item: null, status: "missing" });
        else setFound({ path, item: local ?? null, status: local ? "ready" : "missing" });
      });
    return () => ctl.abort();
    // The bundled copy only matters until the server answers for this path.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key]);
  if (found?.path === path) return found;
  return { item: local ?? null, status: local ? "ready" : "loading" };
}

/* Where a role's or event's picture comes from: a photo uploaded from the dashboard,
   or one of the site's own pictures. */
export function pictureSrc({ photo, image } = {}) {
  if (typeof photo === "string" && photo.startsWith("/api/photos/")) return apiBase() + photo;
  return IMG[image] ?? IMG.stage;
}

/* Reads a file the visitor picked as base64, for the resume upload. */
export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, size: file.size, data: String(reader.result).split(",")[1] ?? "" });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
