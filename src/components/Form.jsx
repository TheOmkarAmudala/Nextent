import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { fieldError, validateAll } from "../lib/validate";

/* Form state, validation and submit handling shared by every form on the site. */
export function useForm(initial = {}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name] && fieldError(value) === "") setErrors((e) => ({ ...e, [name]: "" }));
  };
  const validate = (fields, root) => {
    const found = validateAll(values, fields);
    setErrors((e) => ({ ...e, ...Object.fromEntries(fields.map((f) => [f.name, found[f.name] || ""])) }));
    const firstBad = fields.find((f) => found[f.name]);
    if (firstBad && root) root.querySelector(`[name="${firstBad.name}"]`)?.focus();
    return !firstBad;
  };
  /* Shows the problems the server found, and focuses the first field it named. */
  const fail = (found, root) => {
    setErrors((e) => ({ ...e, ...found }));
    const first = Object.keys(found)[0];
    if (first && root) root.querySelector(`[name="${first}"]`)?.focus();
  };
  const bind = (name) => ({ name, value: values[name] ?? "", error: errors[name], onChange: (v) => set(name, v) });
  return { values, errors, set, validate, fail, bind };
}

function Label({ id, label, required, children, error, wide }) {
  return (
    <div className={`field ${wide ? "sm:col-span-2" : ""}`} data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        <span className="text-sm font-medium">
          {label}
          {!required && <em> (optional)</em>}
        </span>
      </label>
      {children}
      {error ? (
        <small id={`${id}-err`} role="alert" className="text-[13px] text-bad">
          {error}
        </small>
      ) : null}
    </div>
  );
}

export function TextField({ label, name, value, onChange, error, type = "text", required = true, placeholder, wide, multiline, autoComplete = "off" }) {
  const id = useId();
  const common = {
    id,
    name,
    value,
    placeholder,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
    onChange: (e) => onChange(e.target.value),
  };
  return (
    <Label id={id} label={label} required={required} error={error} wide={wide || multiline}>
      {multiline ? <textarea {...common} /> : <input type={type} autoComplete={autoComplete} {...common} />}
    </Label>
  );
}

export function SelectField({ label, name, value, onChange, error, options, required = true, wide }) {
  const id = useId();
  return (
    <Label id={id} label={label} required={required} error={error} wide={wide}>
      <select
        id={id}
        name={name}
        value={value}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Choose one</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Label>
  );
}

/* Pick-any chips. The value is a comma separated list. */
export function ChipGroup({ label, value, onChange, options }) {
  const picked = value ? value.split(", ") : [];
  const toggle = (o) => {
    const next = picked.includes(o) ? picked.filter((p) => p !== o) : [...picked, o];
    onChange(options.filter((x) => next.includes(x)).join(", "));
  };
  return (
    <fieldset className="field m-0 border-0 p-0 sm:col-span-2">
      <legend className="mb-2 text-sm font-medium">
        {label} <em>(pick any)</em>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o} type="button" className="chip" aria-pressed={picked.includes(o)} onClick={() => toggle(o)}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function FileDrop({ file, onChange, error }) {
  return (
    <label data-invalid={error ? "true" : undefined} className="grid min-h-[120px] cursor-pointer place-items-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-(--ln) p-5 text-center text-sm text-(--mu) transition-colors hover:border-o sm:col-span-2">
      <input
        type="file"
        name="cv"
        accept=".pdf,.doc,.docx"
        className="sr-only"
        aria-label="Upload your resume"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 16V4M7 9l5-5 5 5M4 20h16" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <b className="font-semibold text-(--fg)">{file ? file.name : "Upload your resume"}</b>
      <span>PDF or Word, up to 5 MB</span>
      {error ? (
        <small role="alert" className="text-[13px] text-bad">
          {error}
        </small>
      ) : null}
    </label>
  );
}

export function FormNote({ className = "" }) {
  return <p className={`text-[13px] text-(--mu) ${className}`}>Your details go only to the NextENT team.</p>;
}

/* What happens while a form is sending, and why it didn't go if it failed. */
export function SendStatus({ slow, failed }) {
  if (failed)
    return (
      <p role="alert" className="w-full text-[14px] font-medium text-bad">
        {failed}
      </p>
    );
  if (slow)
    return (
      <output className="block w-full text-[13px] text-(--mu)">
        Still sending. The first send after a quiet spell can take up to a minute.
      </output>
    );
  return null;
}

/* Runs a send, and after a few seconds flags it as slow so the visitor knows to wait. */
export function useSend() {
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState("");
  const run = async (send) => {
    setSending(true);
    setFailed("");
    const timer = setTimeout(() => setSlow(true), 4000);
    try {
      return await send();
    } catch (err) {
      setFailed(err.message || "We couldn’t send this. Try again.");
      throw err;
    } finally {
      clearTimeout(timer);
      setSending(false);
      setSlow(false);
    }
  };
  return { sending, slow, failed, run };
}

/* The confirmation shown after a form is sent: a check mark that draws itself, then the details. */
export function Success({ title, children, reference, actions }) {
  const heading = useRef(null);
  // Move focus to the confirmation so keyboard and screen reader users land on it.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div className="grid justify-items-start gap-[18px]" data-testid="form-success">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <motion.circle cx="32" cy="32" r="30" stroke="#FF5B14" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
        <motion.path
          d="M20 33l8 8 16-17"
          stroke="#FF5B14"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        />
      </svg>
      <h2 ref={heading} tabIndex={-1} className="text-[clamp(32px,3.6vw,48px)] outline-none">
        {title}
      </h2>
      <div className="mu max-w-[520px]">{children}</div>
      {reference ? <span className="rounded-full border border-(--ln) px-3.5 py-2 text-sm font-medium">{reference}</span> : null}
      {actions}
    </div>
  );
}
