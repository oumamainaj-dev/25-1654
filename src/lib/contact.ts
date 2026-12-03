import { BRAND } from "../data/site";

const digits = (s: string) => s.replace(/\D/g, "");

/** wa.me deep link to the dealership WhatsApp number with a prefilled message. */
export function waLink(text: string) {
  return `https://wa.me/${digits(BRAND.whatsapp)}?text=${encodeURIComponent(text)}`;
}
export const telLink = () => `tel:+${digits(BRAND.phone)}`;
export const mailLink = (subject: string, body = "") =>
  `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
/** Link to message a customer on WhatsApp from their stored phone number (Kenyan numbers). */
export function waToCustomer(phone: string, text = "") {
  let d = digits(phone);
  if (d.startsWith("0")) d = "254" + d.slice(1);
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}