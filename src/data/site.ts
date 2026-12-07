import { PHOTO } from "./vehicles";

export const BRAND = {
  name: "Tesco Auto Dealers",
  short: "Tesco Auto",
  tagline: "New, used and leased vehicles — cleared, registered, delivered.",
  phone: "+254 720 448 190",
  whatsapp: "+254 720 448 190",
  email: "sales@tescoauto.co.ke",
  address: "Westlands Office Park, Waiyaki Way, Westlands, Nairobi",
  offices: "Westlands (head office) · Mombasa · Kiambu Road · Kisumu",
  odpc: "pending",
  pin: "available on request",
  reg: "Tesco Auto Dealers Limited",
  hours: "Mon–Fri 8:00–18:00 · Sat 9:00–16:00 · Sun by appointment",
};

export const NAV = [
  { label: "Vehicles", to: "/vehicles" },
  { label: "Brands", to: "/brands" },
  { label: "Financing", to: "/financing" },
  { label: "Shipping & Import", to: "/shipping" },
  { label: "Service & Parts", to: "/services" },
  { label: "Journal", to: "/blog" },
  { label: "About", to: "/about" },
];

export const FOOTER_NAV = [
  {
    title: "Buy",
    links: [
      { label: "All vehicles", to: "/vehicles" },
      { label: "Budget-friendly", to: "/vehicles?klass=Budget-Friendly" },
      { label: "Family SUVs", to: "/vehicles?life=Family" },
      { label: "Hybrids & EVs", to: "/vehicles?fuel=Hybrid&fuel=Electric&fuel=Plug-in%20Hybrid" },
      { label: "Book a test drive", to: "/contact" },
    ],
  },
  {
    title: "Own",
    links: [
      { label: "Financing & insurance", to: "/financing" },
      { label: "Trade-in estimator", to: "/vehicles" },
      { label: "Service booking", to: "/services" },
      { label: "Spare parts", to: "/services" },
      { label: "Roadside assistance", to: "/services" },
    ],
  },
  {
    title: "Import",
    links: [
      { label: "Shipping & delivery", to: "/shipping" },
      { label: "Track my shipment", to: "/shipping" },
      { label: "KRA & KPA charges", to: "/shipping" },
      { label: "NTSA registration", to: "/shipping" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Journal", to: "/blog" },
      { label: "FAQ", to: "/faq" },
      { label: "My garage", to: "/account" },
    ],
  },
];

export const CORRIDORS = [
  { origin: "Yokohama, Japan", port: "Mombasa", days: "28–34 days", freight: 185000, note: "Weekly RoRo sailings", tint: "bg-sky-soft", text: "text-sky" },
  { origin: "Jebel Ali, Dubai", port: "Mombasa", days: "12–16 days", freight: 142000, note: "Twice-monthly container", tint: "bg-gold-soft", text: "text-gold" },
  { origin: "Durban, South Africa", port: "Mombasa", days: "9–13 days", freight: 128000, note: "RoRo, right-hand drive", tint: "bg-clay-soft", text: "text-clay" },
];

export const IMPORT_CHARGES = [
  { code: "KRA", label: "Import duty", basis: "25% of customs value", amount: 1_312_500, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Excise duty", basis: "20% (up to 1,500 cc) or 25% (above) of (CIF + duty)", amount: 1_312_500, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "VAT", basis: "16% of (CIF + duty + excise)", amount: 1_260_000, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Import Declaration Fee", basis: "3.5% of customs value", amount: 183_750, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Railway Development Levy", basis: "2% of customs value", amount: 105_000, body: "Kenya Revenue Authority" },
  { code: "KPA", label: "Port handling & storage", basis: "Per unit, 4 free days", amount: 38_400, body: "Kenya Ports Authority" },
  { code: "NTSA", label: "Registration fee", basis: "Fixed, private saloon", amount: 15_500, body: "NTSA" },
  { code: "NTSA", label: "KD number plates", basis: "Pair, reflective", amount: 3_050, body: "NTSA" },
  { code: "AGT", label: "Clearing agent service", basis: "Flat fee per unit", amount: 45_000, body: "Tesco Clearing Ltd" },
];

export const SHIPMENTS = [
  {
    id: "TA-SHP-2291", vehicle: "Mercedes-Benz GLE 450 4MATIC", vessel: "MV Hoegh Trooper", origin: "Jebel Ali, Dubai",
    stage: 2, eta: "14 Mar 2026", etaDays: 6, customer: "Peter Mwangi", bl: "MSCUAE449021",
  },
  {
    id: "TA-SHP-2288", vehicle: "Land Rover Defender 110 D250", vessel: "MV Grande Tema", origin: "Durban, South Africa",
    stage: 1, eta: "19 Mar 2026", etaDays: 11, customer: "Fatuma Ali", bl: "SAFDBN771204",
  },
  {
    id: "TA-SHP-2274", vehicle: "Range Rover Sport HSE", vessel: "MV Morning Cindy", origin: "Yokohama, Japan",
    stage: 3, eta: "09 Mar 2026", etaDays: 1, customer: "Samuel Kiptoo", bl: "NYKYOK330918",
  },
  {
    id: "TA-SHP-2260", vehicle: "Tesla Model 3 Long Range", vessel: "MV Glovis Splendour", origin: "Jebel Ali, Dubai",
    stage: 4, eta: "Cleared 04 Mar 2026", etaDays: 0, customer: "Aisha Noor", bl: "GLVUAE118273",
  },
];

export const SHIP_STAGES = ["Booked", "Departed origin", "In transit", "Arrived at port", "Cleared & released"];

export const SERVICES = [
  { name: "Minor service", detail: "Engine oil, filters, 24-point inspection", price: 8500, hours: "1.5 hrs", tint: "bg-sky-soft", text: "text-sky" },
  { name: "Major service", detail: "Plugs, all filters, brake fluid, coolant flush", price: 24500, hours: "4 hrs", tint: "bg-plum-soft", text: "text-plum" },
  { name: "Hybrid battery health check", detail: "Cell-level report, cooling fan clean", price: 6500, hours: "1 hr", tint: "bg-acacia-soft", text: "text-acacia" },
  { name: "Pre-purchase inspection", detail: "AA-standard 120 points, written report", price: 12000, hours: "2 hrs", tint: "bg-gold-soft", text: "text-gold" },
  { name: "Diagnostics & ECU scan", detail: "Full fault read, live data, road test", price: 4500, hours: "45 min", tint: "bg-clay-soft", text: "text-clay" },
  { name: "Suspension & alignment", detail: "Four-wheel laser alignment, bush check", price: 9800, hours: "2 hrs", tint: "bg-flame-soft", text: "text-flame" },
];

export const PARTS = [
  { name: "Toyota genuine oil filter 90915-YZZE1", sku: "TA-P-1041", price: 1250, stock: 84, fits: "Axio, Fielder, Prius", photo: PHOTO.engine },
  { name: "Denso iridium spark plug set (4)", sku: "TA-P-1052", price: 6800, stock: 31, fits: "Vitz, Demio, Fit", photo: PHOTO.engine },
  { name: "Brembo front brake pads", sku: "TA-P-1119", price: 11400, stock: 17, fits: "X5, GLE, Macan", photo: PHOTO.porsche },
  { name: "Prado 265/65 R17 Dunlop AT tyre", sku: "TA-P-1203", price: 22500, stock: 24, fits: "Prado, Hilux, D-Max", photo: PHOTO.suvRoad },
  { name: "Bosch S5 70Ah battery", sku: "TA-P-1288", price: 18900, stock: 12, fits: "Most petrol saloons", photo: PHOTO.engine },
  { name: "Cabin pollen filter, activated carbon", sku: "TA-P-1305", price: 2400, stock: 63, fits: "RAV4, Harrier, X-Trail", photo: PHOTO.interior },
  { name: "Hybrid inverter coolant, 4L", sku: "TA-P-1360", price: 3900, stock: 40, fits: "Prius, Axio, Harrier", photo: PHOTO.engine },
  { name: "LED headlamp bulb pair H4", sku: "TA-P-1402", price: 4600, stock: 55, fits: "Probox, Vitz, Fit", photo: PHOTO.keys },
];

/** Insurers a customer can ask us to request a quote from. Each insurer sets its own rate, so none is shown here,
 *  and listing a name does not imply a partnership. */
export const INSURERS = [
  { name: "Jubilee Allianz", tint: "bg-sky-soft", text: "text-sky" },
  { name: "APA Insurance", tint: "bg-clay-soft", text: "text-clay" },
  { name: "Britam", tint: "bg-acacia-soft", text: "text-acacia" },
  { name: "CIC General", tint: "bg-plum-soft", text: "text-plum" },
];

/** The kinds of motor cover, in plain English. */
export const COVER_TYPES = [
  { name: "Third-party only", price: "Flat KES 5,000–15,000 a year (private car)", text: "The legal minimum. Pays for injury to other people and damage to their property. Does not repair your own car.", tint: "bg-sky-soft", color: "text-sky" },
  { name: "Third-party, fire & theft", price: "Between the two; the insurer quotes it", text: "Third-party cover plus your own car if it is stolen or burnt. Does not cover accident damage to your car.", tint: "bg-gold-soft", color: "text-gold" },
  { name: "Comprehensive", price: "About 3%–7.5% of the car's value a year", text: "Third-party cover plus repair or replacement of your own car after an accident, fire or theft. Most lenders require it.", tint: "bg-acacia-soft", color: "text-acacia" },
  { name: "Optional add-ons", price: "Extra premium, set by the insurer", text: "Windscreen cover, excess protector, political violence and terrorism cover, courtesy car and roadside assistance.", tint: "bg-plum-soft", color: "text-plum" },
];
/** Indicative facility types. Real rates, terms and deposits are set by each lender at approval. */
export const LENDERS = [
  { name: "Commercial bank, standard", rate: 14, maxTerm: 60, deposit: 20 },
  { name: "Commercial bank, long term", rate: 14.5, maxTerm: 72, deposit: 20 },
  { name: "Low-deposit facility", rate: 15.5, maxTerm: 48, deposit: 10 },
  { name: "SACCO or employer scheme", rate: 12.5, maxTerm: 48, deposit: 10 },
];
export const POSTS = [
  {
    slug: "hybrid-battery-kenya",
    title: "What a hybrid battery actually costs to replace in Kenya",
    excerpt:
      "Everyone quotes the scare number. We priced eight real replacements across Nairobi workshops in February and the spread is wider than you think.",
    category: "Ownership", tag: "Hybrids", date: "26 Feb 2026", read: "7 min", photo: PHOTO.engine, tint: "bg-acacia-soft", text: "text-acacia",
  },
  {
    slug: "kra-valuation-2026",
    title: "KRA's 2026 valuation template: what changed for eight-year-old imports",
    excerpt: "The depreciation schedule shifted quietly in January. Here's the arithmetic on a 2018 Vitz, line by line.",
    category: "Import", tag: "KRA", date: "18 Feb 2026", read: "9 min", photo: PHOTO.showroom, tint: "bg-gold-soft", text: "text-gold",
  },
  {
    slug: "defender-vs-prado",
    title: "Defender 110 vs Prado TX-L on the Loita descent",
    excerpt: "Two days, one bad road, and a photographer who lost a lens cap. The verdict surprised us both.",
    category: "Reviews", tag: "4x4", date: "11 Feb 2026", read: "12 min", photo: PHOTO.suvRoad, tint: "bg-clay-soft", text: "text-clay",
  },
  {
    slug: "ev-charging-nairobi",
    title: "Charging an EV in Nairobi: a map of what works in 2026",
    excerpt: "Twenty-three public points, eleven that were actually live when we drove to them.",
    category: "Ownership", tag: "EV", date: "03 Feb 2026", read: "8 min", photo: PHOTO.tesla, tint: "bg-sky-soft", text: "text-sky",
  },
  {
    slug: "car-care-dust",
    title: "Dust season car care: the five-minute weekly routine",
    excerpt: "Cabin filters, door seals and paint. Cheap habits that keep resale value where you left it.",
    category: "Car care", tag: "Maintenance", date: "22 Jan 2026", read: "5 min", photo: PHOTO.keys, tint: "bg-plum-soft", text: "text-plum",
  },
  {
    slug: "new-models-2026",
    title: "Six models landing in Kenya this year worth waiting for",
    excerpt: "From the facelifted Harrier to Isuzu's new D-Max cab. Expected pricing included.",
    category: "News", tag: "Launches", date: "09 Jan 2026", read: "6 min", photo: PHOTO.mercBlue, tint: "bg-flame-soft", text: "text-flame",
  },
];

export const FAQS = [
  {
    group: "Financing",
    items: [
      { q: "How much deposit do I need?", a: "Each lender sets its own deposit as a percentage of the vehicle price. The financing calculator gives you an estimate, and the lender confirms the exact figure in its offer." },
      { q: "What documents do lenders ask for?", a: "Usually a national ID or passport, your KRA PIN certificate, recent payslips (or business statements if you are self-employed), three to six months of bank statements, and our proforma invoice for the car. Each lender has its own checklist, and our finance desk tells you which one applies." },
      { q: "How is my monthly instalment worked out?", a: "On a reducing balance: principal × monthly rate × (1 + rate)^months ÷ ((1 + rate)^months − 1). The calculator on the Financing page uses this formula. It does not include lender fees, insurance or a tracking device." },
      { q: "What do I pay besides the instalment?", a: "Lenders commonly charge an arrangement or processing fee and a valuation fee, and usually require comprehensive insurance and a vehicle tracking device. The lender is also recorded as an interested party on the logbook until the loan is cleared. All of this should be in your offer letter." },
      { q: "Can I get financing on an imported car before it arrives?", a: "Often, depending on the lender. Some lenders will issue an offer letter against the Bill of Lading and our proforma invoice, with disbursement on clearing. Our finance desk confirms what each lender will do for your case." },
      { q: "Do you finance private-purchase or only your stock?", a: "Our lending partners fund vehicles bought through us. For a private purchase we can still run an inspection and valuation so your own bank has what it needs." },
      { q: "Can I settle the loan early?", a: "Most lenders allow it, and some charge an early-settlement fee. Check the terms in your offer letter before you sign." },
    ],
  },
  {
    group: "Shipping & import",
    items: [
      { q: "How long does a car from Japan take to reach me?", a: "Typically 28–34 days on the water to Mombasa, then 5–9 days clearing, then 1–2 days on the truck to Nairobi. Timings move with shipping schedules and port conditions. Every stage shows in your account." },
      { q: "How is import duty calculated?", a: "KRA values the car from its Current Retail Selling Price (CRSP) list, not from your invoice. On that customs value: import duty is 25%; excise duty is 20% (engines up to 1,500 cc) or 25% (above 1,500 cc) on the value plus duty; VAT is 16% on the value plus duty plus excise; and the Import Declaration Fee (3.5%) and Railway Development Levy (2%) are charged on the value. The calculator on the Shipping page does this sum for you." },
      { q: "Who pays KRA duty and KPA charges?", a: "You do. We show an estimate of the full figure before you commit, and the final amount is the KRA assessment issued for your vehicle, which we share with you before you pay. The breakdown on our Shipping page is illustrative." },
      { q: "What age of car can I import?", a: "Kenya limits the import of used vehicles by age. KEBS has announced that from 1 January 2027 only right-hand-drive vehicles first registered on or after 1 January 2020 may enter the country, and 2019-registered vehicles must arrive by 31 December 2026. Rules change, so ask us to confirm the current position for the exact car you want." },
      { q: "What inspections and documents are needed?", a: "Used vehicles from Japan, the UAE, the UK, Thailand and South Africa need a KEBS Certificate of Roadworthiness from the approved pre-export inspection company before they ship. You will also need your ID or passport and KRA PIN, and we handle the Bill of Lading, invoice, export and de-registration papers." },
      { q: "What happens after the car is cleared at Mombasa?", a: "Once duty is paid and the car is released, we apply for registration with NTSA and arrange number plates and delivery. The time NTSA takes varies, and we show the status in your account." },
      { q: "How can I track my shipment?", a: "Enter your shipment ID or Bill of Lading number on the Shipping page, or open Shipping in your account to see every shipment linked to you. You can only see your own shipments." },
    ],
  },
  {
    group: "Insurance",
    items: [
      { q: "Is car insurance compulsory in Kenya?", a: "Yes. Kenyan law requires at least third-party cover for every vehicle on the road. Lenders normally require comprehensive cover while you still owe on the car." },
      { q: "What is the difference between third-party and comprehensive?", a: "Third-party only pays for injury to other people and damage to their property. Third-party, fire and theft adds your own car if it is stolen or burnt. Comprehensive also repairs or replaces your own car after an accident." },
      { q: "How much does insurance cost?", a: "These are market ranges, not quotes. Comprehensive is commonly 3%–7.5% of the car's value a year, with a minimum premium of about KES 37,500. Third-party only is a flat KES 5,000–15,000 a year for a private car. Insurers add the 0.2% Insurance Training Levy, the 0.25% Policyholders Compensation Fund levy and KES 40 stamp duty. The insurer sets your final rate." },
      { q: "What affects my premium?", a: "The car's value, age, make, engine size and how you use it, your driving and claims history, where it is kept, and any add-ons you choose." },
      { q: "What add-ons can I buy?", a: "Common ones are windscreen cover, an excess protector (which reduces what you pay when you claim), political violence and terrorism cover, a courtesy car, and roadside assistance. Each costs extra and the limits differ by insurer, so compare the policy wording." },
      { q: "Can you arrange insurance for me?", a: "Yes. Choose an insurer in the quote form on the Financing page and we request a quote for you. The insurer underwrites and issues the policy; we are not an insurer." },
      { q: "What do I do after an accident?", a: "Make sure everyone is safe and call emergency services if anyone is hurt. Take photos, do not admit fault, report to the police where required, and tell your insurer as soon as you can and within the time your policy states. Use the garages your insurer approves." },
    ],
  },
  {
    group: "Roadside assistance",
    items: [
      { q: "What does roadside assistance cover?", a: "Typically towing after a breakdown or accident, a jump start, a spare-wheel change, fuel delivery and help if you are locked out. Distance limits and the number of call-outs differ by provider and are listed in the terms." },
      { q: "Is it included with my car?", a: "Some of our vehicles come with a roadside package. If yours does, it is named on your invoice together with what it covers. Otherwise you can add it through your insurer or buy a separate membership." },
      { q: "Does my insurance include it?", a: "Not always. Many insurers offer roadside assistance as an optional add-on, so ask for it when you get your quote." },
      { q: "Who do I call if I break down?", a: "Call the number on your roadside card or policy. If you are not sure, call us on " + BRAND.phone + " and we will point you to the right provider." },
    ],
  },
  {
    group: "Warranty & servicing",
    items: [
      { q: "What warranty comes with a used import?", a: "Six months or 10,000 km on engine and gearbox, in writing. Hybrid battery packs carry twelve months. Wear items such as pads, tyres, wipers and bulbs are excluded." },
      { q: "Do I have to service with you to keep the warranty?", a: "The first two services, yes, at our Kiambu Road workshop. After that any NTSA-registered garage is fine as long as you keep the invoices." },
      { q: "How often should I service my car?", a: "Follow the schedule in your owner's manual. As a rule of thumb, change engine oil and the oil filter about every 5,000 km on mineral oil, or every 7,500–10,000 km on synthetic oil, and book a major service every 20,000–40,000 km. Dust, heat and stop-start traffic in Kenya favour the shorter end." },
      { q: "What is the difference between a minor and a major service?", a: "A minor service covers engine oil, filters and a multi-point inspection. A major service adds spark plugs, all filters, brake fluid and a coolant flush. The Service & Parts page lists current prices and how long each takes." },
      { q: "How long does a hybrid battery last?", a: "Many last eight to ten years or more, depending on use and climate. Our hybrid battery health check gives a cell-level report, so you know its condition before it becomes a problem." },
      { q: "How do I book a service?", a: "Open Service & Parts, pick the service and a date, and we confirm by phone. If you have an account, your service history is kept in your garage." },
    ],
  },
  {
    group: "Buying & trade-in",
    items: [
      { q: "Can I reserve a car online?", a: "A KES 50,000 refundable deposit via M-Pesa or bank escrow holds any unit for seven days. It comes off the purchase price or comes back to you." },
      { q: "Can I test drive or inspect the car first?", a: "Yes. Book a test drive and bring your driving licence and ID. You are welcome to bring your own mechanic, or book our pre-purchase inspection from the Service & Parts page." },
      { q: "How is my trade-in valued?", a: "Model, year, mileage and condition give an instant online range. A 40-minute physical inspection converts that range into a firm written offer valid for 14 days." },
      { q: "Do you deliver outside Nairobi?", a: "Nationwide on covered transport. The price depends on the county and on whether the car goes by covered truck, is driven, or goes on a trailer; the Shipping page has a calculator." },
      { q: "What do I get at handover?", a: "The keys, the inspection report, your registration and logbook status, warranty and insurance papers, and a handover checklist that we go through with you." },
    ],
  },
  {
    group: "Your account & privacy",
    items: [
      { q: "Do I need an account?", a: "No, you can browse and send enquiries without one. An account lets you save cars, track shipments, upload documents, see invoices and keep your service history." },
      { q: "Are my documents safe?", a: "Documents you upload are kept in private storage that only you and our authorised staff can open. They are never shown on the public site." },
      { q: "How do I delete my account?", a: "Open your profile and use the delete option. Records we must keep by law, such as invoices, may be retained. Our Privacy Policy explains what we keep and for how long." },
    ],
  },
];

export const SHOWROOMS = [
  { city: "Nairobi, Westlands — Head office", address: "Westlands Office Park, Waiyaki Way", phone: "+254 720 448 190", hours: "Mon–Sat 8:00–18:00", note: "Sales, finance desk, handover bays", tint: "bg-flame-soft", text: "text-flame" },
  { city: "Mombasa — Port office", address: "Archbishop Makarios Road, Shimanzi", phone: "+254 733 210 884", hours: "Mon–Fri 8:00–17:00", note: "KPA clearing and KRA assessment desk", tint: "bg-sky-soft", text: "text-sky" },
  { city: "Kiambu Road — Workshop & parts", address: "Kiambu Road, opposite Riverside Farm", phone: "+254 726 553 471", hours: "Mon–Sat 7:30–18:00", note: "Service bays, hybrid lab, parts counter", tint: "bg-clay-soft", text: "text-clay" },
  { city: "Kisumu — Satellite branch", address: "Oginga Odinga Street, Al-Imran Plaza", phone: "+254 711 907 302", hours: "Mon–Sat 9:00–17:00", note: "Western region sales and delivery", tint: "bg-acacia-soft", text: "text-acacia" },
];

export const NOTIFICATIONS = [
  { kind: "shipping", title: "MV Hoegh Trooper departed Jebel Ali", detail: "TA-SHP-2291 · Mercedes GLE 450 · ETA 14 Mar", time: "12 min ago", unread: true },
  { kind: "invoice", title: "Invoice INV-2026-0418 generated", detail: "KES 1,842,300 · import charges, Peter Mwangi", time: "1 hr ago", unread: true },
  { kind: "pickup", title: "Vehicle ready for pickup", detail: "Tesla Model 3 · valeted, plates fitted, Bay 4", time: "3 hrs ago", unread: true },
  { kind: "account", title: "New customer account created", detail: "aisha.noor@gmail.com · from Nairobi, mobile", time: "5 hrs ago", unread: false },
  { kind: "login", title: "Customer login", detail: "samuel.kiptoo@outlook.com · Chrome, Nairobi", time: "Yesterday 21:04", unread: false },
  { kind: "service", title: "Service booking reminder", detail: "Wanjiru Kamau · Prado minor service, tomorrow 09:30", time: "Yesterday 16:40", unread: false },
];

export const USER_NOTIFICATIONS = [
  { kind: "shipping", title: "Your car has been loaded", detail: "MV Hoegh Trooper left Jebel Ali. ETA Mombasa 14 Mar.", time: "12 min ago", unread: true },
  { kind: "invoice", title: "Invoice issued — INV-2026-0418", detail: "Import charges KES 1,842,300. Due 18 Mar.", time: "1 hr ago", unread: true },
  { kind: "pickup", title: "Spare parts order ready", detail: "2 items at the Kiambu Road parts counter.", time: "Yesterday", unread: true },
  { kind: "service", title: "Service due in 3 weeks", detail: "RAV4 Hybrid · 30,000 km minor service.", time: "2 days ago", unread: false },
  { kind: "account", title: "Login from a new device", detail: "Safari on iPhone, Nairobi. Not you? Tell us.", time: "4 days ago", unread: false },
  { kind: "account", title: "Welcome to Tesco Auto", detail: "Account created. Wishlist and price alerts are on.", time: "12 Jan 2026", unread: false },
];

export const LEADS = [
  { name: "Peter Mwangi", type: "Test drive", vehicle: "Mercedes GLE 450", when: "Today 14:00", status: "Confirmed", phone: "+254 722 118 490" },
  { name: "Fatuma Ali", type: "Financing", vehicle: "Defender 110 D250", when: "Today 09:12", status: "Docs pending", phone: "+254 715 660 231" },
  { name: "Samuel Kiptoo", type: "Trade-in", vehicle: "2014 Axio → RAV4", when: "Yesterday", status: "Valued", phone: "+254 701 442 887" },
  { name: "Aisha Noor", type: "Reservation", vehicle: "Tesla Model 3", when: "Yesterday", status: "Deposit paid", phone: "+254 738 901 556" },
  { name: "Joseph Barasa", type: "Test drive", vehicle: "Toyota Harrier Z", when: "07 Mar", status: "No-show", phone: "+254 720 337 118" },
  { name: "Njeri Kariuki", type: "Financing", vehicle: "Honda Fit Hybrid", when: "06 Mar", status: "Approved", phone: "+254 733 209 664" },
  { name: "Ali Hassan", type: "Trade-in", vehicle: "2016 Probox → Vitz", when: "05 Mar", status: "Inspecting", phone: "+254 712 884 003" },
];

export const INVOICES = [
  { no: "INV-2026-0418", customer: "Peter Mwangi", item: "Import charges — GLE 450", amount: 1842300, date: "08 Mar 2026", due: "18 Mar 2026", status: "Sent" },
  { no: "INV-2026-0417", customer: "Aisha Noor", item: "Reservation deposit — Model 3", amount: 50000, date: "07 Mar 2026", due: "Paid", status: "Paid" },
  { no: "INV-2026-0412", customer: "Wanjiru Kamau", item: "Minor service + parts", amount: 12740, date: "04 Mar 2026", due: "Paid", status: "Paid" },
  { no: "INV-2026-0409", customer: "Samuel Kiptoo", item: "Vehicle purchase — RR Sport HSE", amount: 18400000, date: "02 Mar 2026", due: "22 Mar 2026", status: "Overdue" },
  { no: "INV-2026-0401", customer: "Njeri Kariuki", item: "Vehicle purchase — Fit Hybrid", amount: 1580000, date: "27 Feb 2026", due: "Paid", status: "Paid" },
  { no: "INV-2026-0398", customer: "Fatuma Ali", item: "Marine insurance — Defender", amount: 78750, date: "25 Feb 2026", due: "10 Mar 2026", status: "Draft" },
];

export const SALES_MONTHLY = [
  { period: "Sep", units: 26, revenue: 148 },
  { period: "Oct", units: 31, revenue: 176 },
  { period: "Nov", units: 38, revenue: 224 },
  { period: "Dec", units: 47, revenue: 301 },
  { period: "Jan", units: 29, revenue: 162 },
  { period: "Feb", units: 34, revenue: 198 },
  { period: "Mar", units: 19, revenue: 121 },
];

export const SALES_WEEKLY = [
  { period: "W1", units: 6, revenue: 34 },
  { period: "W2", units: 4, revenue: 26 },
  { period: "W3", units: 7, revenue: 41 },
  { period: "W4", units: 2, revenue: 20 },
];

export const SALES_YEARLY = [
  { period: "2022", units: 214, revenue: 1180 },
  { period: "2023", units: 268, revenue: 1490 },
  { period: "2024", units: 311, revenue: 1806 },
  { period: "2025", units: 372, revenue: 2214 },
  { period: "2026", units: 82, revenue: 481 },
];

export const MIX = [
  { name: "Family SUV", value: 38, colour: "#1b5fa8" },
  { name: "Budget hatch", value: 24, colour: "#eaa617" },
  { name: "Executive", value: 18, colour: "#6d2b63" },
  { name: "Pickup / 4x4", value: 12, colour: "#bc5f27" },
  { name: "Hybrid & EV", value: 8, colour: "#1c6b4c" },
];

export const USER = {
  name: "Peter Mwangi",
  email: "peter.mwangi@gmail.com",
  phone: "+254 722 118 490",
  since: "Member since Jan 2024",
  kra: "A0091****K",
  location: "Kileleshwa, Nairobi",
  branch: "Westlands head office",
};

/** Last-mile delivery price list (KES) — shared by the public Shipping page and the customer account. */
export const DESTINATIONS = [{ name: "Nairobi", days: 1, truck: 6500, driven: 8500, trailer: 12000 }, { name: "Kiambu", days: 1, truck: 7000, driven: 9000, trailer: 12500 }, { name: "Nakuru", days: 2, truck: 18000, driven: 22000, trailer: 28000 }, { name: "Eldoret", days: 2, truck: 22000, driven: 27000, trailer: 32000 }, { name: "Kisumu", days: 3, truck: 24000, driven: 30000, trailer: 36000 }, { name: "Mombasa", days: 3, truck: 32000, driven: 38000, trailer: 45000 }, { name: "Nyeri", days: 2, truck: 16000, driven: 21000, trailer: 26000 }, { name: "Machakos", days: 2, truck: 15000, driven: 19000, trailer: 24000 }, { name: "Kakamega", days: 3, truck: 27000, driven: 33000, trailer: 39000 }, { name: "Garissa", days: 3, truck: 30000, driven: 36000, trailer: 42000 }];

/** Social profile URLs. Left blank on purpose — paste the dealership's real page URLs here and the
 *  footer icon appears. WhatsApp is built automatically from BRAND.whatsapp. */
export const SOCIAL_LINKS: Record<string, string> = {
  X: "",
  Instagram: "",
  TikTok: "",
  Facebook: "",
};
/** Used until a real profile URL is set above: opens the platform and searches for the dealership. */
export const SOCIAL_FALLBACK: Record<string, string> = {
  X: "https://x.com/search?q=" + encodeURIComponent("Tesco Auto Dealers"),
  Instagram: "https://www.instagram.com/",
  TikTok: "https://www.tiktok.com/search?q=" + encodeURIComponent("Tesco Auto Dealers"),
  Facebook: "https://www.facebook.com/search/top?q=" + encodeURIComponent("Tesco Auto Dealers"),
};
export const whatsappUrl = (text?: string) =>
  `https://wa.me/${BRAND.whatsapp.replace(/\D/g, "")}${text ? "?text=" + encodeURIComponent(text) : ""}`;