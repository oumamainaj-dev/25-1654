import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { getStaff, type StaffMember } from "../services/staff.service";

/** The signed-in person, in the same shape the screens already use (uid / email / metadata). */
export type AppUser = {
  uid: string;
  email: string | null;
  metadata: { lastSignInTime?: string };
};

type AuthState = {
  user: AppUser | null;
  loading: boolean;
  /** Present only when the signed-in user has a row in the staff table. */
  staff: StaffMember | null;
  isStaff: boolean;
  /** True right after the person opened a "reset password" email link — no current password needed. */
  recovering: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const toAppUser = (u: User | null | undefined): AppUser | null =>
  u ? { uid: u.id, email: u.email ?? null, metadata: { lastSignInTime: u.last_sign_in_at ?? undefined } } : null;

/** Error with a friendly message AND a Firebase-style `code` (Profile.tsx matches on the code text). */
class AuthError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

function friendly(e: unknown, fallback: string): AuthError {
  const msg = ((e as { message?: string })?.message ?? "").toLowerCase();
  if (msg.includes("invalid login") || msg.includes("invalid credentials")) return new AuthError("Wrong email or password.", "auth/invalid-credential");
  if (msg.includes("already registered") || msg.includes("already been registered")) return new AuthError("An account with this email already exists. Try signing in.", "auth/email-already-in-use");
  if (msg.includes("password should be at least") || msg.includes("weak")) return new AuthError("Password must be at least 6 characters.", "auth/weak-password");
  if (msg.includes("email not confirmed")) return new AuthError("Please confirm your email first (check your inbox), or ask the dealer to turn off email confirmation.", "auth/email-not-confirmed");
  if (msg.includes("rate limit") || msg.includes("too many")) return new AuthError("Too many attempts. Please wait a minute and try again.", "auth/too-many-requests");
  if (msg.includes("failed to fetch") || msg.includes("network")) return new AuthError("Could not reach the server. Check your internet connection.", "auth/network-request-failed");
  return new AuthError((e as { message?: string })?.message || fallback, "auth/unknown");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [staff, setStaff] = useState<StaffMember | null>(null);
  const [staffFor, setStaffFor] = useState<string | null>(null); // uid the `staff` value belongs to
  const [recovering, setRecovering] = useState(false);

  // 1) Track the Supabase session.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthReady(true);
      return;
    }
    let alive = true;
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      if (!alive) return;
      setUser(toAppUser(data.session?.user));
      setAuthReady(true);
    });
    // NOTE: don't call other supabase methods inside this callback (can deadlock) — just set state.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(toAppUser(session?.user));
      setAuthReady(true);
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      if (event === "SIGNED_OUT") setRecovering(false);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // 2) Look up the staff row whenever the signed-in user changes.
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!uid) {
      setStaff(null);
      setStaffFor(null);
      return;
    }
    let alive = true;
    getStaff(uid)
      .then((s) => alive && (setStaff(s), setStaffFor(uid)))
      .catch(() => alive && (setStaff(null), setStaffFor(uid)));
    return () => {
      alive = false;
    };
  }, [uid]);

  // "loading" stays true until we know BOTH who the user is and whether they are staff (avoids a "not staff" flash).
  const loading = !authReady || (!!uid && staffFor !== uid);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw friendly(error, "Could not sign in.");
  };

  const signup = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) throw friendly(error, "Could not create the account.");
    // With "Confirm email" ON, Supabase returns a user but no session until the link is clicked.
    if (!data.session) {
      throw new AuthError("Account created. Check your email and click the confirmation link, then sign in.", "auth/email-not-confirmed");
    }
    // The customer profile row is created automatically by a database trigger.
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/account/profile` });
    if (error) throw friendly(error, "Could not send the reset link.");
  };

  const changePassword = async (current: string, next: string) => {
    const { data } = await supabase.auth.getSession();
    const email = data.session?.user.email;
    if (!email) throw new AuthError("Not signed in.", "auth/requires-recent-login");
    if (!recovering) {
      // Verify the current password first.
      const { error } = await supabase.auth.signInWithPassword({ email, password: current });
      if (error) throw new AuthError("That password is incorrect.", "auth/wrong-password");
    }
    const { error } = await supabase.auth.updateUser({ password: next });
    if (error) throw friendly(error, "Could not change the password.");
    setRecovering(false);
  };

  const deleteAccount = async (password: string) => {
    const { data } = await supabase.auth.getSession();
    const email = data.session?.user.email;
    if (!email) throw new AuthError("Not signed in.", "auth/requires-recent-login");
    const { error: verr } = await supabase.auth.signInWithPassword({ email, password });
    if (verr) throw new AuthError("That password is incorrect.", "auth/wrong-password");
    const { error } = await supabase.rpc("delete_my_account");
    if (error) throw friendly(error, "Could not delete the account.");
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, staff, isStaff: !!staff, recovering, login, signup, logout, resetPassword, changePassword, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth() must be used inside <AuthProvider>");
  return ctx;
}