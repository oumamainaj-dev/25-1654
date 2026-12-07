import type { Invoice } from "../services/invoices.service";
import { BRAND } from "../data/site";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const kes = (n: number) => "KES " + n.toLocaleString("en-KE");

/** Opens a clean printable invoice in a new tab and triggers the browser's print dialog
 *  (choose "Save as PDF" there). No server or PDF library needed. Returns false if the
 *  browser blocked the pop-up. */
export function printInvoice(inv: Invoice): boolean {
  const w = window.open("", "_blank");
  if (!w) return false;
  const vat = Math.round((inv.amount * 16) / 116);
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(inv.no)}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:40px auto;color:#111;padding:0 20px}h1{margin:0;font-size:22px}
.m{color:#666;font-size:12px}.r{display:flex;justify-content:space-between;margin-top:28px}table{width:100%;border-collapse:collapse;margin-top:28px}
td{padding:10px 0;border-bottom:1px solid #ddd}.t td{font-weight:bold;font-size:18px;border:0}.p{margin-top:28px;background:#f3f3f3;padding:12px;font-size:12px}</style></head><body>
<h1>${esc(BRAND.name)}</h1><p class="m">${esc(BRAND.address)}<br>${esc(BRAND.phone)} · ${esc(BRAND.email)}</p>
<div class="r"><div><div class="m">BILLED TO</div><strong>${esc(inv.customer)}</strong></div>
<div style="text-align:right"><div class="m">INVOICE</div><strong>${esc(inv.no)}</strong><div class="m">Issued ${esc(inv.date)}<br>Due ${esc(inv.due)}<br>Status: ${esc(inv.status)}</div></div></div>
<table><tr><td>${esc(inv.item)}</td><td style="text-align:right">${kes(inv.amount)}</td></tr>
<tr><td class="m">VAT (16%) included</td><td class="m" style="text-align:right">${kes(vat)}</td></tr>
<tr class="t"><td>Total</td><td style="text-align:right">${kes(inv.amount)}</td></tr></table>
<div class="p">Pay via M-Pesa Paybill 400 200 · Account ${esc(inv.no)}</div>
</body></html>`);
  w.document.close();
  // Printed from here, not from an inline <script>, because the site's security headers forbid inline scripts.
  setTimeout(() => { try { w.focus(); w.print(); } catch { /* user can print manually */ } }, 400);
  return true;
}