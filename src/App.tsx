import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import AppRoutes from "./routes";
import { ConfirmHost } from "./lib/confirm";
import { AuthProvider } from "./context/AuthContext";
import { WishlistProvider } from "./context/WishlistContext";

/** Every page change starts at the top (links in the footer used to leave you at the bottom);
 *  links with a #hash scroll to that section instead. */
function ScrollManager() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, search, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <AuthProvider>
        <WishlistProvider>
          <AppRoutes />
          <ConfirmHost />
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}