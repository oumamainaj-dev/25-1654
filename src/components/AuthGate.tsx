import { useState } from "react";
import { Button, Field, inputCls } from "./ui";
import { useAuth } from "../context/AuthContext";

/**
 * Shown instead of an admin/account screen when nobody is signed in.
 * Built entirely from primitives already in components/ui.tsx (Button, Field,
 * inputCls) so it matches the existing design system exactly — no new
 * colours, spacing, or components were introduced.
 */
export default function AuthGate({ mode }: { mode: "admin" | "account" }) {
  const { login, signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isSignup) await signup(email, password);
      else await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-card border border-border bg-card p-6"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
          {mode === "admin" ? "Dealer login" : "My garage"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">
          {isSignup ? "Create an account" : "Sign in"}
        </h1>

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
        </div>

        {error ? <p className="mt-3 text-xs text-flame">{error}</p> : null}

        <Button type="submit" disabled={busy} className="mt-5 w-full">
          {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </Button>

        {mode === "account" ? (
          <button
            type="button"
            onClick={() => setIsSignup((v) => !v)}
            className="mt-4 w-full text-center font-mono text-[11px] text-muted underline"
          >
            {isSignup ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
        ) : null}
      </form>
    </div>
  );
}
