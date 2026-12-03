import { useEffect, useState } from "react";
import { subscribeLeads, subscribeMyLeads, type Lead } from "../services/leads.service";
import { subscribeShipments, subscribeMyShipments, type Shipment } from "../services/shipments.service";
import { subscribeInvoices, subscribeMyInvoices, type Invoice } from "../services/invoices.service";
import { subscribeAdminNotifications, subscribeMyNotifications, type Notification } from "../services/notifications.service";
import { subscribeProfile, type CustomerProfile } from "../services/users.service";
import { subscribeVehicleReviews, type Review } from "../services/reviews.service";
import { subscribeAlerts, type PriceAlert } from "../services/alerts.service";
import { subscribeStaff, subscribeInvites, type StaffMember, type StaffInvite } from "../services/staff.service";
import { subscribeAudit, type AuditEntry } from "../services/audit.service";
import { subscribeChargeOverrides, subscribeSiteSettings, DEFAULT_SETTINGS, chargeKey, type ChargeOverrides, type SiteSettings } from "../services/settings.service";
import { subscribePosts, type Post } from "../services/content.service";
import { subscribeModelPhotos, subscribeModelSpecs, type ModelPhotoRow, type SpecsMap } from "../services/catalogue.service";
import { IMPORT_CHARGES } from "../data/site";

// Each hook follows the same shape. Subscriptions are skipped when the key argument is missing.

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => subscribeLeads((v) => { setLeads(v); setLoading(false); }), []);
  return { leads, loading };
}

export function useMyLeads(uid: string | undefined) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) { setLeads([]); setLoading(false); return; }
    return subscribeMyLeads(uid, (v) => { setLeads(v); setLoading(false); });
  }, [uid]);
  return { leads, loading };
}

export function useShipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => subscribeShipments((v) => { setShipments(v); setLoading(false); }), []);
  return { shipments, loading };
}

export function useMyShipments(uid: string | undefined) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) { setShipments([]); setLoading(false); return; }
    return subscribeMyShipments(uid, (v) => { setShipments(v); setLoading(false); });
  }, [uid]);
  return { shipments, loading };
}

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => subscribeInvoices((v) => { setInvoices(v); setLoading(false); }), []);
  return { invoices, loading };
}

export function useMyInvoices(uid: string | undefined) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) { setInvoices([]); setLoading(false); return; }
    return subscribeMyInvoices(uid, (v) => { setInvoices(v); setLoading(false); });
  }, [uid]);
  return { invoices, loading };
}

export function useAdminNotifications(enabled = true) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  useEffect(() => {
    if (!enabled) { setNotifications([]); return; }
    return subscribeAdminNotifications(setNotifications);
  }, [enabled]);
  return notifications;
}

export function useMyNotifications(uid: string | undefined) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  useEffect(() => {
    if (!uid) { setNotifications([]); return; }
    return subscribeMyNotifications(uid, setNotifications);
  }, [uid]);
  return notifications;
}

export function useMyProfile(uid: string | undefined) {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) { setProfile(null); setLoading(false); return; }
    return subscribeProfile(uid, (p) => { setProfile(p); setLoading(false); });
  }, [uid]);
  return { profile, loading };
}

/** The signed-in customer's wishlist (vehicle slugs) with live updates. */
export function useWishlist(uid: string | undefined) {
  const { profile } = useMyProfile(uid);
  return profile?.wishlist ?? [];
}

export function useVehicleReviews(slug: string | undefined) {
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => {
    if (!slug) { setReviews([]); return; }
    return subscribeVehicleReviews(slug, setReviews);
  }, [slug]);
  return reviews;
}

export function useAlerts(uid: string | undefined) {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  useEffect(() => {
    if (!uid) { setAlerts([]); return; }
    return subscribeAlerts(uid, setAlerts);
  }, [uid]);
  return alerts;
}

export function useStaffList(enabled = true) {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  useEffect(() => {
    if (!enabled) return;
    return subscribeStaff(setStaff);
  }, [enabled]);
  return staff;
}

export function useInvites(enabled = true) {
  const [invites, setInvites] = useState<StaffInvite[]>([]);
  useEffect(() => {
    if (!enabled) return;
    return subscribeInvites(setInvites);
  }, [enabled]);
  return invites;
}

export function useAudit(enabled = true) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  useEffect(() => {
    if (!enabled) return;
    return subscribeAudit(setEntries);
  }, [enabled]);
  return entries;
}

export function useSiteSettings() {
  const [s, setS] = useState<SiteSettings>(DEFAULT_SETTINGS);
  useEffect(() => subscribeSiteSettings(setS), []);
  return s;
}

/** IMPORT_CHARGES from the design, with any amounts the admin has edited layered on top. */
export function useImportCharges() {
  const [overrides, setOverrides] = useState<ChargeOverrides>({});
  useEffect(() => subscribeChargeOverrides(setOverrides), []);
  const charges = IMPORT_CHARGES.map((c) => {
    const o = overrides[chargeKey(c.code, c.label)];
    return typeof o === "number" ? { ...c, amount: o } : c;
  });
  return { charges, overrides };
}

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => subscribePosts((p) => { setPosts(p); setLoading(false); }), []);
  return { posts, loading };
}

export function useModelPhotos() {
  const [photos, setPhotos] = useState<Record<string, ModelPhotoRow>>({});
  useEffect(() => subscribeModelPhotos(setPhotos), []);
  return photos;
}

export function useModelSpecs() {
  const [specs, setSpecs] = useState<SpecsMap>({});
  useEffect(() => subscribeModelSpecs(setSpecs), []);
  return specs;
}