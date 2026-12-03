import LegalPage, { LegalList, LegalTable, T, type Clause } from "../components/LegalPage";

function Emblem() {
  return (
    <div className="flex items-center justify-center rounded-card border border-border bg-card p-8">
      <svg viewBox="0 0 120 120" className="h-36 w-36">
        <circle cx="60" cy="60" r="54" fill="#f2e9d8" />
        <path d="M60 18 L92 30 V62 C92 82 78 96 60 102 C42 96 28 82 28 62 V30 Z" fill="#16150f" />
        <path d="M60 26 L84 35 V62 C84 78 73 89 60 94 C47 89 36 78 36 62 V35 Z" fill="#1c6b4c" />
        <rect x="48" y="58" width="24" height="20" rx="3" fill="#fbf6ec" />
        <path d="M53 58 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="#fbf6ec" strokeWidth="3.5" />
        <circle cx="60" cy="67" r="2.6" fill="#1c6b4c" />
      </svg>
    </div>
  );
}

const CLAUSES: Clause[] = [
  {
    id: "controller", n: "01", title: "Who we are and who is responsible", tone: "acacia",
    plain: "Tesco Auto Dealers Limited is the data controller. Our Data Protection Officer is named below and answers within 30 days.",
    body: (
      <>
        <p>
          This policy explains how Tesco Auto Dealers Limited collects, uses, shares and protects personal
          data, and it is written to comply with the Data Protection Act 2019 of Kenya and the Data Protection
          (General) Regulations 2021.
        </p>
        <LegalTable
          head={["Detail", "Value"]}
          rows={[
            ["Data controller", "Tesco Auto Dealers Limited"],
            ["Registered office", "Westlands Office Park, Waiyaki Way, Westlands, Nairobi"],
            ["Other premises", "Mombasa port office (Shimanzi) · Kiambu Road workshop & parts counter · Kisumu satellite branch"],
            ["ODPC registration", <T>DPA/RG/0091/2024</T>],
            ["Data Protection Officer", "Salma Yusuf — dpo@tescoauto.co.ke"],
          ]}
        />
        <p>
          Where we place your application with a bank or insurer, that organisation becomes an independent
          controller of the data you give it and its own privacy notice applies alongside this one.
        </p>
      </>
    ),
  },
  {
    id: "collect", n: "02", title: "What we collect", tone: "sky",
    plain: "Roughly: who you are, what you drive, what you paid, what we shipped, and how you use this site.",
    body: (
      <>
        <LegalTable
          head={["Category", "Examples"]}
          rows={[
            ["Identity & contact", "Name, email, phone, postal or physical address, preferred branch, next of kin for a purchase or delivery"],
            ["Statutory identifiers", "KRA PIN, national ID or passport number, driving licence number for a test drive"],
            ["Financing data", "Employer, occupation, income, payslips, six months of bank statements, existing obligations, deposit source"],
            ["Vehicle data", "Stock number and chassis of a vehicle you buy, KD registration plate, mileage at service, service and repair history"],
            ["Trade-in data", "Your current vehicle's model, year, mileage, condition, logbook status and inspection findings"],
            ["Payment data", "Invoice records, M-Pesa transaction references, bank transfer references, escrow instructions. We do not store full card numbers"],
            ["Import & shipping data", "Bill of Lading, vessel and voyage, KRA assessment, KPA charges, clearing agent correspondence, NTSA registration records"],
            ["Account data", "Credentials in hashed form, wishlist and saved cars, price-alert targets and channels, notification preferences"],
            ["Activity & device data", "Account creation, sign-in events, IP address, browser and device, timestamps and approximate location — the same events shown in your notifications panel"],
            ["Communications", "Email, WhatsApp and live-chat threads, call notes, and call recordings where we tell you a call is recorded"],
            ["Site analytics", "Pages viewed, listings opened, filters used, referrer, and cookie identifiers described in clause 12"],
            ["Premises data", "CCTV at Westlands, Kiambu Road, Mombasa and Kisumu, retained on a short cycle for security"],
          ]}
        />
        <p>
          We do not seek special-category data. If a health matter is relevant to a vehicle adaptation or an
          insurance disclosure, we collect only what you volunteer and only for that purpose.
        </p>
      </>
    ),
  },
  {
    id: "basis", n: "03", title: "Why we use it, and our lawful basis", tone: "gold",
    body: (
      <LegalTable
        head={["Purpose", "Lawful basis"]}
        rows={[
          ["Responding to an enquiry, booking a test drive, quoting a trade-in", "Consent, and steps prior to a contract"],
          ["Selling, reserving, invoicing and delivering a vehicle", "Performance of a contract"],
          ["Placing a financing or insurance application with a partner you select", "Consent, and performance of a contract"],
          ["Importing, clearing and registering a vehicle (KRA, KPA, NTSA)", "Legal obligation, and performance of a contract"],
          ["Tax records, AML customer due diligence and suspicious-transaction reporting", "Legal obligation"],
          ["Warranty administration, servicing and safety recalls", "Performance of a contract, and legal obligation"],
          ["Sending shipping, invoice, pickup and service notifications", "Performance of a contract"],
          ["Price alerts, offers and journal updates", "Consent, withdrawable at any time"],
          ["Site security, fraud prevention, sign-in monitoring, CCTV", "Legitimate interest in protecting customers, staff and stock"],
          ["Analytics to improve listings and the site", "Consent for non-essential cookies; otherwise legitimate interest on aggregated data"],
          ["Publishing a review you submitted", "Consent"],
        ]}
      />
    ),
  },
  {
    id: "sharing", n: "04", title: "Who we share it with", tone: "clay",
    plain: "Only the parties who have to be involved to import, finance, insure, register, deliver or service your car.",
    body: (
      <>
        <LegalTable
          head={["Recipient", "What they receive, and why"]}
          rows={[
            ["Lenders — NCBA, Absa, Stanbic, Co-operative Bank", "Your financing application and supporting documents, only for the lenders you select"],
            ["Insurers — Jubilee Allianz, APA, Britam, CIC General", "Vehicle and driver details needed to quote and place cover"],
            ["Kenya Revenue Authority", "Importer and consignee details, KRA PIN, invoice and valuation data for duty assessment"],
            ["Kenya Ports Authority and clearing agents", "Consignee details and Bill of Lading data for discharge and release"],
            ["NTSA", "Owner identity and vehicle data for registration, transfer and KD plates"],
            ["Shipping lines and AIS data providers", "Consignment references. AIS providers supply data to us; they do not receive your identity"],
            ["Safaricom M-Pesa and our banks", "Payment references needed to receive, reconcile or refund a payment"],
            ["AA Kenya", "Name, phone, vehicle and plate to activate roadside cover and to inspect a unit"],
            ["Transport and courier partners", "Name, phone and delivery address for a vehicle or parts delivery"],
            ["IT and communications processors", "Hosting, email, WhatsApp Business and analytics providers acting on our written instructions"],
            ["Professional advisers, auditors, regulators", "Where required for audit, legal advice or a lawful request"],
          ]}
        />
        <p>
          We do not sell personal data, and we do not share it with data brokers or advertising networks for
          their own purposes.
        </p>
      </>
    ),
  },
  {
    id: "transfers", n: "05", title: "Transfers outside Kenya", tone: "sky",
    body: (
      <>
        <p>
          Sourcing a vehicle involves suppliers, auction houses and shipping agents in Japan, the United Arab
          Emirates and South Africa, and some of our IT processors host data outside Kenya. Where personal data
          is transferred out of Kenya we rely on one of the grounds permitted by section 48 of the Data
          Protection Act 2019.
        </p>
        <LegalList
          items={[
            "The transfer is necessary to perform the contract you asked us to perform — for example naming you as consignee on a Bill of Lading.",
            "You have given explicit consent after being informed of the risk.",
            "The recipient is bound by written contractual safeguards imposing standards equivalent to the Act, including purpose limitation, security obligations and audit rights.",
          ]}
        />
        <p>We share only the minimum needed — typically name, contact detail and consignment reference.</p>
      </>
    ),
  },
  {
    id: "retention", n: "06", title: "How long we keep it",
    body: (
      <LegalTable
        head={["Record", "Retention"]}
        rows={[
          ["Enquiry or test-drive record that did not convert", "24 months from last contact"],
          ["Sale, invoice, tax and payment records", "7 years, as required by tax law"],
          ["AML customer due-diligence records", "7 years from the end of the relationship"],
          ["Import, clearing and NTSA registration records", "7 years"],
          ["Financing and insurance application documents", "12 months after the decision, unless the facility completed — then with the sale record"],
          ["Warranty and service history", "Life of the warranty plus 6 years"],
          ["Account, wishlist, alerts and notification history", "Until you close the account, then 90 days"],
          ["Sign-in and security logs", "12 months"],
          ["CCTV footage", "30 days, unless retained for a specific incident"],
          ["Marketing consent records", "Duration of consent plus 24 months as proof of consent"],
        ]}
      />
    ),
  },
  {
    id: "security", n: "07", title: "How we protect it", tone: "acacia",
    body: (
      <LegalList
        items={[
          "Encryption in transit, and at rest for financing documents and identity records.",
          "Role-based access in the dealer panel — sales staff cannot see bank statements, and only Finance and the Managing Director can issue or void an invoice.",
          "Two-factor authentication required for every staff account with access to customer records, with session timeout and an audit log of administrative actions.",
          "Payment details verified by callback before any large transfer, because impersonation fraud is the real risk in this trade.",
          "Vendor due diligence and a written processing agreement before a processor touches customer data.",
          "Staff training on data handling at induction and annually, with disciplinary consequences for misuse.",
        ]}
      />
    ),
  },
  {
    id: "rights", n: "08", title: "Your rights under the Data Protection Act 2019", tone: "flame",
    plain: "You can see it, correct it, delete it, object to it, take it with you, or withdraw consent. We answer inside 30 days, free.",
    body: (
      <>
        <LegalList
          items={[
            <><T>Access</T> — a copy of the personal data we hold about you and how it is used.</>,
            <><T>Rectification</T> — correction of inaccurate or incomplete data, including a wrong mileage or plate record.</>,
            <><T>Erasure</T> — deletion where we no longer need the data, subject to the tax and AML retention in clause 06.</>,
            <><T>Objection</T> — to processing based on legitimate interest, and to direct marketing at any time and without reason.</>,
            <><T>Restriction</T> — to pause processing while an accuracy or objection dispute is resolved.</>,
            <><T>Portability</T> — your data in a structured, commonly used format where technically feasible.</>,
            <><T>Withdrawal of consent</T> — at any time, without affecting processing already carried out.</>,
            <><T>Not to be subject to a decision based solely on automated processing</T> — see clause 09.</>,
          ]}
        />
        <p>
          Exercise any right by writing to dpo@tescoauto.co.ke or at the Westlands head office. We respond
          within thirty (30) days and we do not charge. We may ask you to verify your identity first, because
          releasing a customer's records to the wrong person is itself a breach.
        </p>
        <p>
          If you are unhappy with our response you may complain to the{" "}
          <T>Office of the Data Protection Commissioner</T>, Britam Tower, Hospital Road, Upper Hill, Nairobi
          — info@odpc.go.ke. You may complain to the ODPC without coming to us first.
        </p>
      </>
    ),
  },
  {
    id: "automated", n: "09", title: "Automated decisions and profiling",
    body: (
      <p>
        We do not make automated decisions with legal or significant effect on you. The calculators on this
        site are arithmetic tools that do not score you, do not check your credit file and do not decide
        anything. Credit scoring is carried out by the lender you select, under its own policy and its own
        privacy notice; if you want to know how a lender scored you, ask that lender, and you have a right to
        an explanation from it. We do use simple preference logic — for example matching a price alert to new
        stock — which you can turn off in Profile &amp; alerts.
      </p>
    ),
  },
  {
    id: "cookies", n: "10", title: "Cookies and similar technologies", tone: "plum",
    body: (
      <>
        <LegalTable
          head={["Type", "Purpose", "Control"]}
          rows={[
            ["Essential", "Session, sign-in, cart and security. The site cannot work without these", "Cannot be switched off"],
            ["Preference", "Remembering your branch, filters, view density and alert channels", "On/off in the cookie banner or your browser"],
            ["Analytics", "Aggregated page and listing performance so we know which stock to photograph better", "Off by default until you consent"],
          ]}
        />
        <p>
          We do not use advertising or cross-site tracking cookies. You can clear or block cookies in your
          browser; blocking essential cookies will break sign-in, reservations and the parts checkout.
        </p>
      </>
    ),
  },
  {
    id: "marketing", n: "11", title: "Marketing, alerts and how to stop them", tone: "gold",
    body: (
      <p>
        Transactional messages — shipment stage changes, invoice issued, car ready for pickup, service
        reminders, security alerts — are part of the service and continue while you have an open order or
        vehicle with us. Marketing messages, price alerts, offers and the journal newsletter run on consent
        only. Every email carries an unsubscribe link, every WhatsApp broadcast accepts <T>STOP</T>, and the
        notification matrix under Profile &amp; alerts lets you set each event against each channel
        independently. Opting out of marketing never affects your warranty, order or price.
      </p>
    ),
  },
  {
    id: "children", n: "12", title: "Children's data",
    body: (
      <p>
        The site is not directed at children and we do not knowingly create accounts for anyone under
        eighteen. We do not process a child's data except where a parent gives us a minor's name as a
        beneficiary or next of kin on a purchase record. If you believe a child has given us data, write to
        dpo@tescoauto.co.ke and we will delete it.
      </p>
    ),
  },
  {
    id: "breach", n: "13", title: "If something goes wrong", tone: "flame",
    plain: "A serious breach goes to the regulator within 72 hours and to you without undue delay.",
    body: (
      <p>
        We maintain an incident response procedure. Where a personal-data breach presents a real risk of harm,
        we notify the Office of the Data Protection Commissioner within seventy-two (72) hours of becoming
        aware of it, and we notify affected customers without undue delay with a plain description of what
        happened, what data was involved, what we have done, and what you should do. We keep a record of every
        breach, including those we assess as not notifiable, and the reasoning for that assessment.
      </p>
    ),
  },
  {
    id: "changes", n: "14", title: "Changes to this policy",
    body: (
      <p>
        We update this policy when our processing changes or when guidance from the ODPC changes. The date at
        the top of this page is the version date. Material changes — a new category of data, a new recipient,
        a new purpose — are notified in your Customer Panel and by email at least fourteen (14) days before
        they take effect, and where the change relies on consent we ask again rather than assume.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalPage
      eyebrow="Legal · Privacy Policy"
      title="Privacy Policy"
      lead="What we collect, why we are allowed to, who else sees it, how long we keep it, and how you take control — under Kenya's Data Protection Act 2019."
      updated="8 March 2026"
      emblem={<Emblem />}
      clauses={CLAUSES}
      officer={{
        role: "Data Protection Officer",
        name: "Salma Yusuf, Finance & Compliance Lead",
        email: "dpo@tescoauto.co.ke",
      }}
    />
  );
}
