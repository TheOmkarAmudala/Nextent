/* A row of single-choice filter chips, grouped under a legend that screen readers announce. */
export default function ChipFilter({ label, options, value, onChange, className = "" }) {
  return (
    <fieldset className={`m-0 flex flex-wrap gap-2 border-0 p-0 ${className}`}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={o === value} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </fieldset>
  );
}
