import { useRef, useState } from "react";
import { submitForm } from "../lib/submit";
import { useMotionPref } from "../lib/motion-pref";
import { ChipGroup, FormNote, SelectField, Success, TextField, useForm } from "./Form";

/* A one-page form built from a list of fields. After a valid submit it swaps itself
   for the confirmation that success(values) returns. */
export default function SimpleForm({ kind, fields, submitLabel, success, oneColumn = false, fullWidthButton = false, label }) {
  const form = useForm();
  const ref = useRef(null);
  const { still } = useMotionPref();
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    const checks = fields.filter((f) => !f.chips).map((f) => ({ name: f.name, type: f.type, required: f.required !== false }));
    if (!form.validate(checks, ref.current)) return;
    setSending(true);
    await submitForm(kind, form.values);
    setSending(false);
    setDone(success(form.values));
    requestAnimationFrame(() => ref.current?.scrollIntoView?.({ block: "center", behavior: still ? "auto" : "smooth" }));
  };

  if (done) {
    const s = done;
    return (
      <div ref={ref}>
        <Success title={s.title} reference={s.reference} actions={s.actions}>
          {s.body}
        </Success>
      </div>
    );
  }

  return (
    <form
      ref={ref}
      noValidate
      aria-label={label}
      onSubmit={onSubmit}
      className={`grid gap-x-5 gap-y-4 ${oneColumn ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}
    >
      {fields.map((f) => {
        const b = form.bind(f.name);
        if (f.chips) return <ChipGroup key={f.name} label={f.label} options={f.chips} value={b.value} onChange={b.onChange} />;
        if (f.options)
          return <SelectField key={f.name} {...b} label={f.label} options={f.options} required={f.required !== false} wide={f.wide && !oneColumn} />;
        return (
          <TextField
            key={f.name}
            {...b}
            label={f.label}
            type={f.type}
            placeholder={f.placeholder}
            required={f.required !== false}
            multiline={f.multiline}
            wide={f.wide && !oneColumn}
          />
        );
      })}
      <div className={`mt-2 flex flex-wrap items-center justify-between gap-3 ${oneColumn ? "" : "sm:col-span-2"}`}>
        <button type="submit" className={`btn btn-primary ${fullWidthButton ? "w-full" : ""}`} disabled={sending}>
          {sending ? "Sending…" : submitLabel}
        </button>
        <FormNote />
      </div>
    </form>
  );
}
