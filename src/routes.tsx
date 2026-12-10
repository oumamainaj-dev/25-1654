import { Link, Route, Routes } from "react-router-dom";
import Home from "./screens/Home";
import Listings from "./screens/Listings";
import Brands from "./screens/Brands";
import BrandCatalog from "./screens/BrandCatalog";
import ModelDetail from "./screens/ModelDetail";
import VehicleDetail from "./screens/VehicleDetail";
import Compare from "./screens/Compare";
import Services from "./screens/Services";
import Financing from "./screens/Financing";
import Shipping from "./screens/Shipping";
import About from "./screens/About";
import Contact from "./screens/Contact";
import Blog from "./screens/Blog";
import BlogPost from "./screens/BlogPost";
import Faq from "./screens/Faq";
import Terms from "./screens/Terms";
import Privacy from "./screens/Privacy";
import AdminOverview from "./screens/admin/Overview";
import AdminVehicles from "./screens/admin/Vehicles";
import AdminPromotions from "./screens/admin/Promotions";
import AdminCatalogue from "./screens/admin/Catalogue";
import AdminLeads from "./screens/admin/Leads";
import AdminShipping from "./screens/admin/Shipping";
import AdminCharges from "./screens/admin/Charges";
import AdminInvoices from "./screens/admin/Invoices";
import AdminContent from "./screens/admin/Content";
import AdminAbout from "./screens/admin/About";
import AdminUsers from "./screens/admin/Users";
import AdminSettings from "./screens/admin/Settings";
import AccountOverview from "./screens/account/Overview";
import AccountBookings from "./screens/account/Bookings";
import AccountShipping from "./screens/account/Shipping";
import AccountFinance from "./screens/account/Finance";
import AccountService from "./screens/account/Service";
import AccountInvoices from "./screens/account/Invoices";
import AccountProfile from "./screens/account/Profile";
import ProtectedRoute from "./components/ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/vehicles" element={<Listings />} />
      <Route path="/brands" element={<Brands />} />
      <Route path="/brands/:slug" element={<BrandCatalog />} />
      <Route path="/brands/:slug/:model" element={<ModelDetail />} />
      <Route path="/vehicles/:slug" element={<VehicleDetail />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/services" element={<Services />} />
      <Route path="/financing" element={<Financing />} />
      <Route path="/shipping" element={<Shipping />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />

      <Route path="/admin" element={<ProtectedRoute mode="admin"><AdminOverview /></ProtectedRoute>} />
      <Route path="/admin/vehicles" element={<ProtectedRoute mode="admin"><AdminVehicles /></ProtectedRoute>} />
      <Route path="/admin/promotions" element={<ProtectedRoute mode="admin"><AdminPromotions /></ProtectedRoute>} />
      <Route path="/admin/catalogue" element={<ProtectedRoute mode="admin"><AdminCatalogue /></ProtectedRoute>} />
      <Route path="/admin/leads" element={<ProtectedRoute mode="admin"><AdminLeads /></ProtectedRoute>} />
      <Route path="/admin/shipping" element={<ProtectedRoute mode="admin"><AdminShipping /></ProtectedRoute>} />
      <Route path="/admin/charges" element={<ProtectedRoute mode="admin"><AdminCharges /></ProtectedRoute>} />
      <Route path="/admin/invoices" element={<ProtectedRoute mode="admin"><AdminInvoices /></ProtectedRoute>} />
      <Route path="/admin/content" element={<ProtectedRoute mode="admin"><AdminContent /></ProtectedRoute>} />
      <Route path="/admin/about" element={<ProtectedRoute mode="admin"><AdminAbout /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute mode="admin"><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute mode="admin"><AdminSettings /></ProtectedRoute>} />

      <Route path="/account" element={<ProtectedRoute mode="account"><AccountOverview /></ProtectedRoute>} />
      <Route path="/account/bookings" element={<ProtectedRoute mode="account"><AccountBookings /></ProtectedRoute>} />
      <Route path="/account/shipping" element={<ProtectedRoute mode="account"><AccountShipping /></ProtectedRoute>} />
      <Route path="/account/finance" element={<ProtectedRoute mode="account"><AccountFinance /></ProtectedRoute>} />
      <Route path="/account/service" element={<ProtectedRoute mode="account"><AccountService /></ProtectedRoute>} />
      <Route path="/account/invoices" element={<ProtectedRoute mode="account"><AccountInvoices /></ProtectedRoute>} />
      <Route path="/account/profile" element={<ProtectedRoute mode="account"><AccountProfile /></ProtectedRoute>} />

      <Route
        path="*"
        element={
          <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper">
            <p className="font-display text-2xl font-semibold tracking-tight">Page not found</p>
            <Link to="/" className="font-mono text-[12px] text-flame underline">
              Back to home
            </Link>
          </div>
        }
      />
    </Routes>
  );
}