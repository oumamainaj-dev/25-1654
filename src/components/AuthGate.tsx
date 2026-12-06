import { useState } from "react";
import { Button, Field, inputCls } from "./ui";
import { useAuth } from "../context/AuthContext";

/**
 * Shown instead of an admin/account screen when nobody is signed in.
 * Built entirely from primitives already in components/ui.tsx (Button, Field,
 * inputCls) so it matches the existing design system exactly — no new
 * colours, spacing, or components were introduced.
 *
 * Views: sign in, create account, and "forgot password" (sends the reset email
 * through AuthContext.resetPassword, which links back to /account/profile).
 */
type View = "signin" | "signup" | "reset";

export default function AuthGate({ mode }: { mode: "admin" | "account" }) {
  const { login, signup, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [view, setView] = useState<View>("signin");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function go(next: View) {
    setView(next);
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (view === "reset") {
        await resetPassword(email);
        // Same message whether or not the email has an account, so nobody can probe which emails are registered.
        setNotice("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.");
      } else if (view === "signup") {
        await signup(email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const title = view === "signup" ? "Create an account" : view === "reset" ? "Reset your password" : "Sign in";
  const submitLabel = view === "signup" ? "Create account" : view === "reset" ? "Send reset link" : "Sign in";

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-card border border-border bg-card p-6"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
          {mode === "admin" ? "Dealer login" : "My garage"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">{title}</h1>

        {view === "reset" ? (
          <p className="mt-2 text-sm text-muted">
            Enter the email you signed up with and we&apos;ll send you a link to choose a new password.
          </p>
        ) : null}

        <div className="mt-5 space-y-4">
          <Field label="Email">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </Field>
          {view !== "reset" ? (
            <Field label="Password">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </Field>
          ) : null}
        </div>

        {view === "signin" ? (
          <div className="mt-2 text-right">
            <button
              type="button"
              onClick={() => go("reset")}
              className="font-mono text-[11px] text-muted underline"
            >
              Forgot password?
            </button>
          </div>
        ) : null}

        {error ? <p className="mt-3 text-xs text-flame">{error}</p> : null}
        {notice ? <p className="mt-3 text-xs text-acacia">{notice}</p> : null}

        <Button type="submit" disabled={busy} className="mt-5 w-full">
          {busy ? "Please wait…" : submitLabel}
        </Button>

        {view === "reset" ? (
          <button
            type="button"
            onClick={() => go("signin")}
            className="mt-4 w-full text-center font-mono text-[11px] text-muted underline"
          >
            Back to sign in
          </button>
        ) : mode === "account" ? (
          <button
            type="button"
            onClick={() => go(view === "signup" ? "signin" : "signup")}
            className="mt-4 w-full text-center font-mono text-[11px] text-muted underline"
          >
            {view === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
        ) : null}
      </form>
    </div>
  );
}