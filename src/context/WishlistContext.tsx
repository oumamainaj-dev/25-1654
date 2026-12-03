import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useWishlist } from "../hooks/useDashboardData";
import { addToWishlist, removeFromWishlist } from "../services/users.service";

type WishlistState = {
  slugs: string[];
  has: (slug: string) => boolean;
  /** Toggles a vehicle. Signed-out visitors are sent to the sign-in screen first. */
  toggle: (slug: string) => Promise<void>;
};

const Ctx = createContext<WishlistState | null>(null);

/** One shared live subscription for every heart button on the page. */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const slugs = useWishlist(user?.uid);
  const value = useMemo<WishlistState>(
    () => ({
      slugs,
      has: (slug) => slugs.includes(slug),
      toggle: async (slug) => {
        if (!user) {
          navigate("/account");
          return;
        }
        if (slugs.includes(slug)) await removeFromWishlist(user.uid, slug);
        else await addToWishlist(user.uid, slug);
      },
    }),
    [slugs, user, navigate],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlistActions() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWishlistActions() must be used inside <WishlistProvider>");
  return v;
}