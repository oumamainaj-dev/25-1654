import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

// Matches INVOICES in data/site.ts
export type Invoice = {
  id: string;
  no: string;
  customer: string;
  customerUid?: string;
  item: string;
  amount: number;
  date: string;
  due: string;
  status: "Draft" | "Sent" | "Paid" | "Overdue";
};

export function subscribeInvoices(cb: (invoices: Invoice[]) => void) {
  return live(
    "invoices",
    async () => check(await supabase.from("invoices").select("*").order("date", { ascending: false })) as Invoice[],
    cb,
  );
}

export function subscribeMyInvoices(uid: string, cb: (invoices: Invoice[]) => void) {
  return live(
    "invoices",
    async () => check(await supabase.from("invoices").select("*").eq("customerUid", uid).order("date", { ascending: false })) as Invoice[],
    cb,
  );
}

export async function createInvoice(input: Omit<Invoice, "id">) {
  check(await supabase.from("invoices").insert(input));
}

export async function updateInvoiceStatus(id: string, status: Invoice["status"]) {
  check(await supabase.from("invoices").update({ status }).eq("id", id));
}