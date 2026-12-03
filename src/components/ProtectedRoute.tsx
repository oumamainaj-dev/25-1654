import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthGate from "./AuthGate";
import { Button } from "./ui";

export default function ProtectedRoute({
  children,
  mode,
}: {
  children: ReactNode;
  mode: "admin" | "account";
}) {
  const { user, loading, isStaff, logout } = useAuth();

  if (loading) return null;
  if (!user) return <AuthGate mode={mode} />;

  // Admin screens are for staff only. The database rules already block the data;
  // this keeps customers from seeing an empty/broken dealer dashboard.
  if (mode === "admin" && !isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Dealer area</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">This account isn't staff</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            You're signed in as {user.email}. A Tesco Auto owner needs to add you to the staff list before you can open the dealer dashboard.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button to="/account">My garage</Button>
            <Button variant="outline" onClick={() => logout()}>Sign out</Button>
          </div>
          <Link to="/" className="mt-4 block font-mono text-[11px] text-flame underline">Back to home</Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}