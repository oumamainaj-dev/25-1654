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
  odpc: "ODPC registration DPA/RG/0091/2024",
  pin: "P051••••••K",
  reg: "Tesco Auto Dealers Limited, C.128••••",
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

export const TRUST = [
  { label: "NTSA-licensed dealer", note: "Licence TA/0442/2019" },
  { label: "KRA-compliant clearing", note: "Agent code CA-8813" },
  { label: "AA Kenya inspected", note: "Every unit, before listing" },
  { label: "M-Pesa & bank escrow", note: "Paybill 400 200" },
];

export const TESTIMONIALS = [
  {
    quote:
      "I had been quoted 14 days for clearing at Mombasa and it took nine. They sent me the KRA assessment before I paid a shilling, so there were no surprise fees at the end.",
    name: "Wanjiru Kamau",
    role: "Bought a Prado TX-L, imported from Yokohama",
    photo: PHOTO.whiteSuv,
    accent: "sky" as const,
  },
  {
    quote:
      "The trade-in number they gave online was the number I got in the showroom. That never happens.",
    name: "Dennis Otieno",
    role: "Traded a 2014 Axio for a RAV4 Hybrid",
    photo: PHOTO.suvRoad,
    accent: "clay" as const,
  },
  {
    quote:
      "Delivered to Kisumu on a covered truck with 41 km on the odometer. My wife cried. I nearly did.",
    name: "Achieng' Nyawira",
    role: "Nissan X-Trail, delivered upcountry",
    photo: PHOTO.greyCar,
    accent: "acacia" as const,
  },
];

export const CORRIDORS = [
  { origin: "Yokohama, Japan", port: "Mombasa", days: "28–34 days", freight: 185000, note: "Weekly RoRo sailings", tint: "bg-sky-soft", text: "text-sky" },
  { origin: "Jebel Ali, Dubai", port: "Mombasa", days: "12–16 days", freight: 142000, note: "Twice-monthly container", tint: "bg-gold-soft", text: "text-gold" },
  { origin: "Durban, South Africa", port: "Mombasa", days: "9–13 days", freight: 128000, note: "RoRo, right-hand drive", tint: "bg-clay-soft", text: "text-clay" },
];

export const IMPORT_CHARGES = [
  { code: "KRA", label: "Import duty", basis: "25% of customs value", amount: 1_312_500, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Excise duty", basis: "20% of (CIF + duty)", amount: 1_312_500, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "VAT", basis: "16% of (CIF + duty + excise)", amount: 1_260_000, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Import Declaration Fee", basis: "3.5% of customs value", amount: 183_750, body: "Kenya Revenue Authority" },
  { code: "KRA", label: "Railway Development Levy", basis: "2% of customs value", amount: 105_000, body: "Kenya Revenue Authority" },
  { code: "KPA", label: "Port handling & storage", basis: "Per unit, 4 free days", amount: 38_400, body: "Kenya Ports Authority" },
  { code: "INS", label: "Marine insurance", basis: "1.5% of CIF value", amount: 78_750, body: "Jubilee Marine Cargo" },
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

export const INSURERS = [
  { name: "Jubilee Allianz", premium: "3.8%", perks: "Free towing 200 km, courtesy car 5 days", tint: "bg-sky-soft", text: "text-sky" },
  { name: "APA Insurance", premium: "4.1%", perks: "Excess protector, political risk cover", tint: "bg-clay-soft", text: "text-clay" },
  { name: "Britam", premium: "3.6%", perks: "Windscreen KES 60K, no-claim rebate", tint: "bg-acacia-soft", text: "text-acacia" },
  { name: "CIC General", premium: "4.4%", perks: "Comprehensive + passenger legal liability", tint: "bg-plum-soft", text: "text-plum" },
];

export const LENDERS = [
  { name: "NCBA Asset Finance", rate: 13.5, maxTerm: 60, deposit: 20 },
  { name: "Absa Vehicle Loan", rate: 14.2, maxTerm: 60, deposit: 15 },
  { name: "Stanbic Vehicle & Asset", rate: 13.9, maxTerm: 72, deposit: 20 },
  { name: "Co-op Bank Asset Finance", rate: 14.8, maxTerm: 48, deposit: 10 },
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
      { q: "How much deposit do I need?", a: "Between 10% and 20% of the vehicle price depending on the lender. Co-op Bank goes to 10% for salaried applicants with a three-month payslip history; NCBA and Stanbic sit at 20% for imports still on the water." },
      { q: "Can I get financing on an imported car before it arrives?", a: "Yes. Lenders will issue an offer letter against the Bill of Lading and our proforma invoice. Disbursement happens on clearing, so your first instalment starts after the car is in your hands." },
      { q: "Do you finance private-purchase or only your stock?", a: "Our lending partners fund vehicles bought through us. For a private purchase we can still run the AA inspection and valuation so your own bank has what it needs." },
    ],
  },
  {
    group: "Shipping & import",
    items: [
      { q: "How long does a car from Japan take to reach me?", a: "28–34 days on the water to Mombasa, then 5–9 days clearing, then 1–2 days on the truck to Nairobi. We show every stage live on your dashboard." },
      { q: "Who pays KRA duty and KPA charges?", a: "You do, but we assess and publish the full figure before you commit. The breakdown on our Shipping page is the same template KRA uses, so the number you see is the number you pay." },
      { q: "What is the eight-year rule?", a: "Kenya only permits import of vehicles under eight years old from the year of first registration. A car first registered in 2018 is importable through 31 December 2026." },
    ],
  },
  {
    group: "Warranty & servicing",
    items: [
      { q: "What warranty comes with a used import?", a: "Six months or 10,000 km on engine and gearbox, in writing. Hybrid battery packs carry twelve months. Wear items — pads, tyres, wipers, bulbs — are excluded." },
      { q: "Do I have to service with you to keep the warranty?", a: "The first two services, yes, at our Kiambu Road workshop. After that any NTSA-registered garage is fine as long as you keep the invoices." },
      { q: "Is roadside assistance included?", a: "Twelve months of AA Kenya cover comes with every vehicle over KES 2M: towing to 200 km, battery jump, fuel delivery and lockout." },
    ],
  },
  {
    group: "Buying & trade-in",
    items: [
      { q: "Can I reserve a car online?", a: "A KES 50,000 refundable deposit via M-Pesa or bank escrow holds any unit for seven days. It comes off the purchase price or comes back to you." },
      { q: "How is my trade-in valued?", a: "Model, year, mileage and condition give an instant online range. A 40-minute physical inspection converts that range into a firm written offer valid for 14 days." },
      { q: "Do you deliver outside Nairobi?", a: "Nationwide on covered transport. Kisumu, Eldoret and Mombasa are KES 18,000–32,000 depending on the unit; the Shipping page has a calculator." },
    ],
  },
];

export const TEAM = [
  { name: "Grace Wambui", role: "Managing Director", note: "18 years in vehicle import, ex-Toyota Kenya", photo: PHOTO.showroom },
  { name: "Ken Mutiso", role: "Head of Clearing", note: "Licensed KRA clearing agent, CA-8813", photo: PHOTO.keys },
  { name: "Brian Ochieng", role: "Workshop Foreman", note: "Master technician, hybrid-certified", photo: PHOTO.engine },
  { name: "Salma Yusuf", role: "Finance & Insurance Lead", note: "Places 40+ facilities a month", photo: PHOTO.interior },
];

export const MILESTONES = [
  { year: "2009", text: "Started as a two-bay garage in Industrial Area with one tow truck." },
  { year: "2014", text: "First direct import from Yokohama. Twelve units, all sold before landing." },
  { year: "2019", text: "NTSA dealer licence and our own KRA clearing desk at Mombasa." },
  { year: "2023", text: "Hybrid and EV workshop opens; first Leaf battery rebuild in Kenya." },
  { year: "2026", text: "1,480 vehicles delivered, 62 staff, three showrooms." },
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