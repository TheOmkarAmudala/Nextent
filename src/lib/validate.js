/* Returns an error message for a field, or "" when it is fine. */
export function fieldError(value, { required = true, type = "text" } = {}) {
  const v = String(value ?? "").trim();
  if (!v) return required ? "Please fill this in" : "";
  if (type === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Check the email address";
  if (type === "tel" && v.replace(/\D/g, "").length < 10) return "Add a 10 digit number";
  if (type === "url" && !/^https?:\/\/\S+\.\S+/.test(v)) return "Start the link with https://";
  return "";
}

export function validateAll(values, fields) {
  const errors = {};
  for (const f of fields) {
    const msg = fieldError(values[f.name], f);
    if (msg) errors[f.name] = msg;
  }
  return errors;
}

export const firstName = (name) => String(name ?? "").trim().split(/\s+/)[0];

export const makeRef = (prefix) => `${prefix} NXT-${Math.floor(1000 + Math.random() * 9000)}`;
