import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { img } from "../data/vehicles";

type View = "signin" | "signup" | "forgot";

const SLIDES = [
  {
    photo: img("photo-1590496793907-4d66e2994b4d", 1400, 1600),
    alt: "A container ship being loaded by cranes at a busy port at dusk",
    title: "Follow your import, step by step.",
    copy: "Every imported car gets a shipment ID. See the vessel and the stage it has reached.",
  },
  {
    photo: img("photo-1770319942638-a5989632f2ad", 1400, 1600),
    alt: "Rows of cars parked in a large lot",
    title: "Your garage, on any device.",
    copy: "Save cars you like and come back to them whenever you are ready.",
  },
  {
    photo: img("photo-1761917904658-2a9ecb84a169", 1400, 1600),
    alt: "A car carrier truck transporting vehicles on a road",
    title: "Requests and records in one place.",
    copy: "Reservations, test drives, trade-ins and finance requests, all under one login.",
  },
];

const field =
  "h-12 w-full rounded-sm border border-line-strong bg-card px-4 text-[15px] text-ink placeholder:text-muted-2 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20";

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

/**
 * Shown instead of an account / dealer screen when nobody is signed in.
 * Real email + password sign-in, sign-up and password reset through useAuth.
 */
export default function AuthGate({ mode }: { mode: "admin" | "account" }) {
  const { login, signup, resetPassword } = useAuth();
  const [view, setView] = useState<View>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setSlide((n) => (n + 1) % SLIDES.length), 6500);
    return () => window.clearInterval(t);
  }, []);

  function go(v: View) {
    setView(v);
    setError(null);
    setNotice(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (view === "signup") {
      if (password !== confirm) return setError("The two passwords do not match.");
      if (!agree) return setError("Please accept the Terms of Service and Privacy Policy to continue.");
    }
    setBusy(true);
    try {
      if (view === "signup") await signup(email.trim(), password);
      else if (view === "forgot") {
        await resetPassword(email.trim());
        setNotice("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
      } else await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const s = SLIDES[slide];
  const isAdmin = mode === "admin";
  const score = strength(password);
  const title = view === "signup" ? "Open your garage" : view === "forgot" ? "Reset your password" : isAdmin ? "Dealer sign-in" : "Welcome back";
  const sub =
    view === "signup"
      ? "Takes a minute. Use an email address you check."
      : view === "forgot"
        ? "Enter your email and we will send you a link to choose a new password."
        : isAdmin
          ? "Staff accounts only."
          : "Sign in to your garage, reservations and requests.";

  return (
    <div className="flex min-h-screen flex-col bg-bone font-sans text-ink lg:flex-row">
      <div className="flex w-full flex-1 flex-col px-6 py-8 sm:px-12 lg:w-1/2 lg:flex-none lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-baseline gap-3">
            <span className="font-display text-[24px] font-semibold tracking-tight">
              Tesco <em className="font-normal text-oxide">Auto</em>
            </span>
            <span className="hidden border-l border-line-strong pl-3 text-xs tracking-[0.16em] text-teal sm:inline">
              {isAdmin ? "DEALER PANEL" : "MY ACCOUNT"}
            </span>
          </Link>
          <Link to="/" className="flex items-center gap-1.5 text-[13px] text-muted hover:text-ink">
            <ArrowLeft size={14} strokeWidth={1.5} /> Back to the site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-[2.4rem] leading-[1.05] font-semibold tracking-tight">{title}</h1>
          <p className="mt-3 text-[15px] text-muted">{sub}</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="text-[13px] font-medium">Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field + " mt-2"}
              />
            </label>

            {view !== "forgot" ? (
              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor="auth-pass" className="text-[13px] font-medium">Password</label>
                  {view === "signin" ? (
                    <button type="button" onClick={() => go("forgot")} className="border-b border-teal text-[13px] text-teal hover:text-ink">
                      Forgot password?
                    </button>
                  ) : null}
                </div>
                <div className="relative mt-2">
                  <input
                    id="auth-pass"
                    type={show ? "text" : "password"}
                    required
                    minLength={view === "signup" ? 8 : 6}
                    autoComplete={view === "signup" ? "new-password" : "current-password"}
                    placeholder={view === "signup" ? "At least 8 characters" : ""}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={field + " pr-12"}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    aria-label={show ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-xs p-1.5 text-muted hover:text-ink"
                  >
                    {show ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                  </button>
                </div>
                {view === "signup" ? (
                  <div className="mt-2 flex gap-1.5" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={"h-1 flex-1 rounded-full " + (i < score ? (score < 3 ? "bg-gold-bright" : "bg-teal") : "bg-kraft")} />
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {view === "signup" ? (
              <>
                <label className="block">
                  <span className="text-[13px] font-medium">Confirm password</span>
                  <input
                    type={show ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className={field + " mt-2"}
                  />
                </label>
                <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-muted">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal" />
                  <span>
                    I agree to the{" "}
                    <Link to="/terms" className="border-b border-teal text-teal">Terms of Service</Link> and{" "}
                    <Link to="/privacy" className="border-b border-teal text-teal">Privacy Policy</Link>.
                  </span>
                </label>
              </>
            ) : null}

            {error ? <p role="alert" className="text-[13px] text-oxide">{error}</p> : null}
            {notice ? (
              <p className="flex items-start gap-2 border border-teal bg-paper p-3 text-[13px]">
                <Check size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal" /> {notice}
              </p>
            ) : null}

            <button disabled={busy} className="h-12 w-full rounded-xs bg-ink text-[15px] font-medium text-bone hover:bg-ink-soft disabled:opacity-60">
              {busy ? "Please wait…" : view === "signup" ? "Create account" : view === "forgot" ? "Send reset link" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center text-[14px] text-muted">
            {view === "signin" && !isAdmin ? (
              <>New to Tesco Auto? <button onClick={() => go("signup")} className="border-b border-teal font-medium text-teal hover:text-ink">Create an account</button></>
            ) : null}
            {view === "signup" ? (
              <>Already have an account? <button onClick={() => go("signin")} className="border-b border-teal font-medium text-teal hover:text-ink">Sign in</button></>
            ) : null}
            {view === "forgot" ? (
              <button onClick={() => go("signin")} className="border-b border-teal font-medium text-teal hover:text-ink">Back to sign in</button>
            ) : null}
          </div>
        </div>

        <p className="text-xs text-muted-2">
          © 2026 Tesco Auto Dealers. <Link to="/privacy" className="hover:text-ink">Privacy Policy</Link> ·{" "}
          <Link to="/terms" className="hover:text-ink">Terms of Service</Link>
        </p>
      </div>

      <div className="relative order-first h-36 w-full shrink-0 overflow-hidden bg-ink sm:h-44 lg:order-none lg:h-auto lg:w-1/2">
        {SLIDES.map((sl, i) => (
          <img
            key={sl.title}
            src={sl.photo}
            alt={i === slide ? sl.alt : ""}
            className={"absolute inset-0 h-full w-full object-cover transition-opacity duration-700 " + (i === slide ? "opacity-100" : "opacity-0")}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-ink/10" />
        <div className="absolute inset-x-5 bottom-4 lg:inset-x-12 lg:bottom-12">
          <h2 key={s.title} className="max-w-[460px] animate-fade-in font-display text-[1.35rem] leading-[1.1] font-semibold tracking-tight text-bone lg:text-[2.3rem] lg:leading-[1.05]">{s.title}</h2>
          <p key={s.copy} className="mt-3 hidden max-w-[420px] lg:block animate-fade-in text-[15px] leading-relaxed text-dim">{s.copy}</p>
          <div className="mt-3 flex gap-2 lg:mt-6">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.title}
                onClick={() => setSlide(i)}
                aria-label={`Show slide ${i + 1}`}
                className={i === slide ? "h-1.5 w-7 rounded-full bg-gold-bright" : "h-1.5 w-1.5 rounded-full bg-bone/50 hover:bg-bone"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}