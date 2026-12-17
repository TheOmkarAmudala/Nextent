/* Field rules for every form. They match the checks the website runs, so a visitor
   sees the same message whether the browser or the server catches the problem. */

export const MESSAGES = {
  required: "Please fill this in",
  email: "Check the email address",
  tel: "Add a 10 digit number",
  url: "Start the link with https://",
  choice: "Pick one of the choices",
};

export const text = (max = 120, opts = {}) => ({ kind: "text", max, ...opts });
export const email = (opts = {}) => ({ kind: "email", max: 160, ...opts });
export const tel = (opts = {}) => ({ kind: "tel", max: 20, ...opts });
export const url = (opts = {}) => ({ kind: "url", max: 300, ...opts });
export const oneOf = (choices, opts = {}) => ({ kind: "one", choices, ...opts });
/* A comma separated pick of any of the choices, as the site's chip groups send it. */
export const anyOf = (choices, opts = {}) => ({ kind: "any", choices, required: false, ...opts });

function check(rule, raw) {
  const v = String(raw ?? "").trim();
  const required = rule.required !== false;
  if (!v) return required ? MESSAGES.required : "";
  if (v.length > rule.max) return `Keep this under ${rule.max} characters`;
  if (rule.kind === "email" && !/^\S+@\S+\.\S+$/.test(v)) return MESSAGES.email;
  if (rule.kind === "tel" && v.replace(/\D/g, "").length < 10) return MESSAGES.tel;
  if (rule.kind === "url" && !/^https?:\/\/\S+\.\S+/.test(v)) return MESSAGES.url;
  if (rule.kind === "one" && !rule.choices.includes(v)) return MESSAGES.choice;
  if (rule.kind === "any" && !v.split(",").every((p) => rule.choices.includes(p.trim()))) return MESSAGES.choice;
  return "";
}

/* Checks a body against a schema. Returns the clean values (known fields only,
   trimmed) and any errors by field name. */
export function validate(schema, body = {}) {
  const values = {};
  const errors = {};
  for (const [name, rule] of Object.entries(schema)) {
    const raw = body?.[name];
    if (raw !== undefined && raw !== null && typeof raw !== "string") {
      errors[name] = MESSAGES.required;
      continue;
    }
    const msg = check(rule, raw);
    if (msg) errors[name] = msg;
    else values[name] = String(raw ?? "").trim();
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}
