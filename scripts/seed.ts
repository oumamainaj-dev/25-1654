/**
 * Run once to populate Firestore with starting data, using the original
 * design's mock records as a template — WITHOUT their wrong/reused stock
 * photos, so nothing misleading ever goes live. Upload real photos per
 * vehicle from the admin panel after seeding.
 *
 * Usage:
 *   pnpm add -D tsx
 *   pnpm exec tsx scripts/seed.ts
 *
 * Requires the same .env.local as the app (VITE_FIREBASE_* keys), plus
 * Firestore rules that allow writes from whoever runs this — easiest is
 * to temporarily relax rules, seed, then restore rules/firestore.rules.
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, collection, addDoc } from "firebase/firestore";
import { vehicles } from "../src/data/vehicles";
import { LEADS, INVOICES, SHIPMENTS } from "../src/data/site";

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);

async function seedVehicles() {
  for (const v of vehicles) {
    // photo/gallery intentionally cleared — see file header.
    await setDoc(doc(db, "vehicles", v.slug), { ...v, photo: "", gallery: [] });
    console.log("Seeded vehicle:", v.slug);
  }
}

async function seedLeads() {
  for (const l of LEADS) {
    await addDoc(collection(db, "leads"), { ...l, createdAt: new Date() });
  }
  console.log(`Seeded ${LEADS.length} leads`);
}

async function seedInvoices() {
  for (const inv of INVOICES) {
    await addDoc(collection(db, "invoices"), inv);
  }
  console.log(`Seeded ${INVOICES.length} invoices`);
}

async function seedShipments() {
  for (const s of SHIPMENTS) {
    await setDoc(doc(db, "shipments", s.id), s);
  }
  console.log(`Seeded ${SHIPMENTS.length} shipments`);
}

async function main() {
  await seedVehicles();
  await seedLeads();
  await seedInvoices();
  await seedShipments();
  console.log("Done.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
