import { useRef, useState } from "react";
import { submitForm } from "../lib/api";
import { useMotionPref } from "../lib/motion-pref";
import { ChipGroup, FormNote, SelectField, SendStatus, Success, TextField, useForm, useSend } from "./Form";

/* A one-page form built from a list of fields. After the server saves it, the form swaps
   itself for the confirmation that success(values) returns, with the server's reference. */
export default function SimpleForm({ kind, extra, fields, submitLabel, success, oneColumn = false, fullWidthButton = false, label }) {
  const form = useForm();
  const ref = useRef(null);
  const { still } = useMotionPref();
  const { sending, slow, failed, run } = useSend();
  const [done, setDone] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    const checks = fields.filter((f) => !f.chips).map((f) => ({ name: f.name, type: f.type, required: f.required !== false }));
    if (!form.validate(checks, ref.current)) return;
    let saved;
    try {
      saved = await run(() => submitForm(kind, form.values, extra));
    } catch (err) {
      if (err.fields) form.fail(err.fields, ref.current);
      return;
    }
    setDone({ reference: saved.reference, ...success(form.values) });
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
        <SendStatus slow={slow} failed={failed} />
      </div>
    </form>
  );
}
