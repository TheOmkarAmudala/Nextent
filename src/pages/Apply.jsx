import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Btn from "../components/Btn";
import { FileDrop, FormNote, SelectField, SendStatus, Success, TextField, useForm, useSend } from "../components/Form";
import Section from "../components/Section";
import SplitText from "../components/SplitText";
import { HOURS, PROGRAM_ROLE, ROLES, START_WHEN, YEARS, findRole } from "../data/content";
import { useMotionPref } from "../lib/motion-pref";
import { usePage } from "../lib/page";
import { readFile, submitForm, useLiveList } from "../lib/api";
import { firstName } from "../lib/validate";

const STEPS = ["About you", "Your work", "Review"];
const STEP_FIELDS = [
  [
    { name: "name" },
    { name: "email", type: "email" },
    { name: "phone", type: "tel" },
    { name: "college" },
    { name: "year" },
    { name: "city" },
  ],
  [{ name: "role" }, { name: "link", type: "url", required: false }, { name: "why" }, { name: "hours" }, { name: "start" }],
];
const REVIEW = [
  ["Name", "name"],
  ["Email", "email"],
  ["Phone", "phone"],
  ["College", "college"],
  ["Year", "year"],
  ["City", "city"],
  ["Role", "role"],
  ["Link", "link"],
  ["Hours each week", "hours"],
  ["Start", "start"],
  ["Why", "why"],
];
const MAX_CV = 5 * 1024 * 1024;
const NEXT = [
  ["We review", "The startup and our team read every application."],
  ["Short call", "If it’s a fit, you get a 20 minute call."],
  ["Offer", "You hear back either way, usually within two weeks."],
];

/* A three step application: details, work, then a review before sending. */
export default function Apply() {
  const [params] = useSearchParams();
  /* Roles added from the dashboard arrive from the server a moment after the page opens. */
  const roles = useLiveList("/api/roles", "roles", ROLES);
  const role = roles.find((r) => r.id === params.get("role")) ?? findRole(params.get("role"));
  const program = params.get("track") === "program";
  usePage("Apply", "surface");
  const { still } = useMotionPref();
  const form = useForm({ role: program ? PROGRAM_ROLE : role ? role.title : "" });
  const [step, setStep] = useState(0);
  const [file, setFile] = useState(null);
  const [cvError, setCvError] = useState("");
  const { sending, slow, failed, run } = useSend();
  const [done, setDone] = useState(null);
  const box = useRef(null);
  const roleTitle = role?.title ?? "";
  useEffect(() => {
    if (roleTitle && !program && !form.values.role) form.set("role", roleTitle);
    // Only fill the role in once it is known; never overwrite a choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleTitle]);

  const back = role
    ? { to: `/role/${role.id}`, label: "Back to the role" }
    : program
      ? { to: "/program", label: "Back to the program" }
      : { to: "/opportunities", label: "All roles" };
  const scrollTop = () => box.current?.scrollIntoView?.({ block: "start", behavior: still ? "auto" : "smooth" });

  const next = async () => {
    if (step < 2) {
      if (form.validate(STEP_FIELDS[step], box.current)) {
        setStep(step + 1);
        scrollTop();
      }
      return;
    }
    if (file && file.size > MAX_CV) return showProblems({ cv: "Keep the file under 5 MB" });
    let saved;
    try {
      saved = await run(async () => submitForm("apply", { ...form.values, cv: file ? await readFile(file) : null }));
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length) showProblems(err.fields);
      return;
    }
    setDone({ ...form.values, reference: saved.reference });
    scrollTop();
  };
  /* Takes the visitor back to the step with the first field the server turned down. */
  function showProblems(fields) {
    const { cv, ...rest } = fields;
    setCvError(cv ?? "");
    const back = STEP_FIELDS.findIndex((s) => s.some((f) => f.name in rest));
    setStep(back === -1 ? 1 : back);
    requestAnimationFrame(() => form.fail(rest, box.current));
  }
  const b = form.bind;

  return (
    <Section theme="surface" className="pt-[150px] pb-24">
      <div className="wrap max-w-[920px]" ref={box}>
        <Link to={back.to} className="mb-7 inline-flex gap-2 text-[15px] font-medium text-(--mu) hover:text-(--fg)">
          ← {back.label}
        </Link>
        <div>
          <span className="eyebrow">{program ? "Program application" : "Application"}</span>
        </div>
        <SplitText as="h1" className="page-title text-[clamp(38px,5vw,68px)]">
          {role ? (
            `Apply for ${role.title}`
          ) : program ? (
            "Apply to the next cohort"
          ) : (
            <>
              Apply to a <span className="text-o">startup role.</span>
            </>
          )}
        </SplitText>

        {done ? (
          <div className="mt-10">
            <Success
              title={`Application sent, ${firstName(done.name)}.`}
              reference={done.reference}
              actions={
                <>
                  <div className="mt-2 grid w-full grid-cols-3 gap-5 max-[800px]:grid-cols-1">
                    {NEXT.map(([h, p], i) => (
                      <div key={h} className="grid content-start gap-2.5 border-t border-(--ln) pt-6">
                        <small className="text-[13px] font-medium acc-num">0{i + 1}</small>
                        <h3>{h}</h3>
                        <p className="mu">{p}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Btn to="/opportunities">Browse more roles</Btn>
                    <Btn to="/" variant="secondary">
                      Back to home
                    </Btn>
                  </div>
                </>
              }
            >
              Your application for {done.role} is with the team. You’d hear back by email within a week.
            </Success>
          </div>
        ) : (
          <>
            <ol className="mt-10 mb-8 grid list-none grid-cols-3 gap-3 p-0" aria-label="Application steps">
              {STEPS.map((s, i) => (
                <li
                  key={s}
                  aria-current={i === step ? "step" : undefined}
                  className={`grid gap-2.5 text-sm font-medium ${i <= step ? "text-(--fg)" : "text-(--mu)"}`}
                >
                  <motion.span className="block h-[3px] rounded bg-(--ln)" animate={{ backgroundColor: i <= step ? "#FF5B14" : "rgba(0,0,0,0)" }} />
                  {i + 1} · {s}
                </li>
              ))}
            </ol>
            <form className="panel" noValidate aria-label="Application form" onSubmit={(e) => e.preventDefault()}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3 }}
                >
                  {step === 0 && (
                    <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                      <TextField {...b("name")} label="Full name" placeholder="As on your college ID" />
                      <TextField {...b("email")} label="Email" type="email" placeholder="you@college.edu" />
                      <TextField {...b("phone")} label="Phone" type="tel" placeholder="10 digit mobile number" />
                      <TextField {...b("college")} label="College" placeholder="College name" />
                      <SelectField {...b("year")} label="Year of study" options={YEARS} />
                      <TextField {...b("city")} label="City" placeholder="Where you live now" />
                    </div>
                  )}
                  {step === 1 && (
                    <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                      <SelectField {...b("role")} label="Role" options={program ? [PROGRAM_ROLE] : roles.map((r) => r.title)} wide />
                      <TextField {...b("link")} label="Portfolio, GitHub or LinkedIn link" type="url" placeholder="https://" required={false} wide />
                      <FileDrop
                        file={file}
                        error={cvError}
                        onChange={(f) => {
                          setFile(f);
                          setCvError(f && f.size > MAX_CV ? "Keep the file under 5 MB" : "");
                        }}
                      />
                      <TextField {...b("why")} label="Why do you want this?" placeholder="A few lines about what you want to learn or build" multiline />
                      <SelectField {...b("hours")} label="Hours you can give each week" options={HOURS} />
                      <SelectField {...b("start")} label="When can you start?" options={START_WHEN} />
                    </div>
                  )}
                  {step === 2 && (
                    <div>
                      <h3 className="mb-3">Check your details</h3>
                      <dl className="m-0" data-testid="review">
                        {REVIEW.map(([label, key]) => (
                          <ReviewRow key={key} label={label} value={form.values[key]} />
                        ))}
                        <ReviewRow label="Resume" value={file?.name} />
                      </dl>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  className={`btn btn-secondary ${step ? "" : "invisible"}`}
                  onClick={() => {
                    setStep(step - 1);
                    scrollTop();
                  }}
                  aria-hidden={step ? undefined : true}
                  tabIndex={step ? undefined : -1}
                >
                  Back
                </button>
                <button type="button" className="btn btn-primary" onClick={next} disabled={sending}>
                  {step === 2 ? (sending ? "Sending…" : "Submit application") : "Continue"}
                </button>
              </div>
            </form>
            <div className="mt-4 grid gap-2">
              <SendStatus slow={slow} failed={failed} />
              <FormNote />
            </div>
          </>
        )}
      </div>
    </Section>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="grid grid-cols-[160px_minmax(0,1fr)] gap-4 border-b border-(--ln) py-3.5 text-[15px] max-[640px]:grid-cols-1 max-[640px]:gap-1">
      <dt className="text-(--mu)">{label}</dt>
      <dd className="m-0 break-words">{value ? value : <span className="text-(--mu)">Not added</span>}</dd>
    </div>
  );
}
