import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Btn from "../components/Btn";
import { SendStatus, TextField, useForm, useSend } from "../components/Form";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Section from "../components/Section";
import { useAuth } from "../lib/auth";
import { usePage } from "../lib/page";
import { firstName } from "../lib/validate";

const MIN_PASSWORD = 8;
const MODES = [
  ["login", "Log in"],
  ["register", "Create account"],
];

/* Only follow a next link that stays on this site. */
const safeNext = (next) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "");

function SignedIn({ user, isAdmin, logout }) {
  return (
    <div className="grid justify-items-start gap-5">
      <h2 className="text-[clamp(28px,3vw,40px)]">You’re logged in, {firstName(user.name)}.</h2>
      <p className="mu">{user.email}</p>
      <div className="flex flex-wrap gap-3">
        {isAdmin ? <Btn to="/admin">Open the dashboard</Btn> : <Btn to="/opportunities">Browse roles</Btn>}
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Log out
        </button>
      </div>
    </div>
  );
}

export default function Login() {
  usePage("Log in", "surface");
  const { user, isAdmin, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState("login");
  const form = useForm();
  const { sending, slow, failed, run } = useSend();
  const ref = useRef(null);
  const creating = mode === "register";

  const fields = [
    ...(creating ? [{ name: "name" }] : []),
    { name: "email", type: "email" },
    { name: "password" },
  ];

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.validate(fields, ref.current)) return;
    const { name, email, password } = form.values;
    if (creating && password.trim().length < MIN_PASSWORD) {
      form.fail({ password: `Use at least ${MIN_PASSWORD} characters` }, ref.current);
      return;
    }
    try {
      const who = await run(() => (creating ? register({ name, email, password }) : login(email, password)));
      navigate(safeNext(params.get("next")) || (who.role === "admin" ? "/admin" : "/"));
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length) form.fail(err.fields, ref.current);
    }
  };

  const b = form.bind;
  return (
    <Section theme="surface" className="pt-[150px] pb-[clamp(72px,9vw,128px)]">
      <div className="wrap">
        <PageHero
          eyebrow="Your account"
          title={
            creating ? (
              <>
                Create your <span className="text-o">account.</span>
              </>
            ) : (
              <>
                Welcome <span className="text-o">back.</span>
              </>
            )
          }
          lead={creating ? "Save time on your next application and event pass." : "Log in to NextENT. The team’s dashboard opens from here too."}
        />
        <Reveal className="panel mt-12 max-w-[520px]">
          {user ? (
            <SignedIn user={user} isAdmin={isAdmin} logout={logout} />
          ) : (
            <>
              <fieldset className="m-0 mb-6 flex gap-2 border-0 p-0">
                <legend className="sr-only">Log in or create an account</legend>
                {MODES.map(([key, label]) => (
                  <button key={key} type="button" className="chip" aria-pressed={mode === key} onClick={() => setMode(key)}>
                    {label}
                  </button>
                ))}
              </fieldset>
              <form ref={ref} noValidate aria-label={creating ? "Create account" : "Log in"} onSubmit={onSubmit} className="grid gap-4">
                {creating ? <TextField {...b("name")} label="Full name" autoComplete="name" /> : null}
                <TextField {...b("email")} label="Email" type="email" autoComplete="email" />
                <TextField
                  {...b("password")}
                  label="Password"
                  type="password"
                  autoComplete={creating ? "new-password" : "current-password"}
                  placeholder={creating ? `At least ${MIN_PASSWORD} characters` : undefined}
                />
                <div className="mt-2 grid gap-3">
                  <button type="submit" className="btn btn-primary w-full" disabled={sending}>
                    {sending ? "One moment…" : creating ? "Create account" : "Log in"}
                  </button>
                  <SendStatus slow={slow} failed={failed} />
                </div>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
