import LegalPage, { LegalList, LegalTable, T, type Clause } from "../components/LegalPage";

function Emblem() {
  return (
    <div className="flex items-center justify-center rounded-card border border-border bg-card p-8">
      <svg viewBox="0 0 120 120" className="h-36 w-36">
        <circle cx="60" cy="60" r="54" fill="#f2e9d8" />
        <path d="M60 18 L92 30 V62 C92 82 78 96 60 102 C42 96 28 82 28 62 V30 Z" fill="#16150f" />
        <path d="M60 26 L84 35 V62 C84 78 73 89 60 94 C47 89 36 78 36 62 V35 Z" fill="#dc3a15" />
        <path d="M44 60 h32 M60 44 v32" stroke="#fbf6ec" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="60" r="14" fill="none" stroke="#fbf6ec" strokeWidth="3" />
      </svg>
    </div>
  );
}

const CLAUSES: Clause[] = [
  {
    id: "acceptance", n: "01", title: "Acceptance, eligibility and capacity", tone: "sky",
    plain: "By using this site or buying from us you accept these terms. You must be 18 or older and legally able to contract.",
    body: (
      <>
        <p>
          These Terms of Service govern your use of tescoauto.co.ke and every transaction you enter into with
          Tesco Auto Dealers Limited (<T>"Tesco Auto"</T>, <T>"we"</T>, <T>"us"</T>), a company incorporated in
          Kenya with its registered office at Westlands Office Park, Waiyaki Way, Westlands, Nairobi. By
          browsing the site, creating an account, reserving a vehicle, submitting a financing or insurance
          enquiry, booking a service, ordering parts or requesting an import, you agree to be bound by them.
        </p>
        <p>
          You must be at least eighteen (18) years old and have legal capacity to enter into a binding
          contract under Kenyan law. Where you act for a company, partnership, SACCO or other entity, you
          confirm you are authorised to bind it and that entity is jointly liable with you for the
          transaction. We may require documentary proof of authority before releasing a vehicle.
        </p>
      </>
    ),
  },
  {
    id: "definitions", n: "02", title: "Definitions",
    body: (
      <LegalList
        items={[
          <><T>"Vehicle"</T> — any motor vehicle listed, reserved, sold, imported, serviced or delivered by us.</>,
          <><T>"Listing"</T> — a vehicle page on the site, including its images, specification, mileage and price.</>,
          <><T>"Reservation"</T> — a time-limited hold on a vehicle secured by the deposit described in clause 07.</>,
          <><T>"Import Charges"</T> — statutory and third-party charges payable on an imported vehicle, including KRA duty, excise duty, VAT, IDF and RDL, KPA handling and storage, marine insurance, NTSA registration and plate fees, and clearing agent fees.</>,
          <><T>"Estimator Tools"</T> — the loan and EMI calculator, trade-in estimator, delivery calculator, insurance quote widget and import charge calculator on this site.</>,
          <><T>"Tracking Data"</T> — vessel position, voyage, stage and ETA information displayed on the site or in your customer panel.</>,
          <><T>"Customer Panel"</T> — the signed-in area at /account, including wishlist, price alerts, invoices, bookings and notifications.</>,
        ]}
      />
    ),
  },
  {
    id: "invitation", n: "03", title: "Listings are an invitation to treat", tone: "gold",
    plain: "A price on the site is not a binding offer. A contract exists only when we confirm your order in writing.",
    body: (
      <>
        <p>
          Every listing, price, specification, availability status and promotional offer on this site is an
          invitation to treat and not an offer capable of acceptance. Stock moves daily across our Westlands,
          Kiambu Road, Mombasa and Kisumu locations, and units marked <T>"In transit"</T> or{" "}
          <T>"Arriving soon"</T> are not yet in our physical possession.
        </p>
        <p>
          A binding contract of sale is formed only when we issue a signed proforma or sale invoice naming the
          specific vehicle, its chassis number and the agreed price, and you have paid in accordance with that
          invoice. Where an obvious pricing, specification or currency error appears in a listing, we may
          decline or cancel the order and refund any amount received in full, without further liability.
        </p>
      </>
    ),
  },
  {
    id: "descriptions", n: "04", title: "Vehicle descriptions, mileage and inspection reports", tone: "clay",
    plain: "We describe cars as accurately as we can from documents and inspection, but you must inspect before you buy.",
    body: (
      <>
        <p>
          Specifications, mileage, year of first registration, fuel consumption figures, safety ratings and
          feature lists are compiled from manufacturer data, export certificates, auction sheets and
          third-party inspection reports. Figures such as consumption and range are manufacturer or
          laboratory figures and will differ in Kenyan conditions.
        </p>
        <p>
          Odometer readings are disclosed as recorded at the point of inspection or export. We do not alter
          odometers and we report any discrepancy we become aware of. Independent inspection reports,
          including AA Kenya reports, are the opinion of that third party on the date of inspection; we pass
          them to you unaltered but do not adopt them as our own warranty.
        </p>
        <p>
          You are responsible for satisfying yourself as to the condition and suitability of a vehicle before
          purchase, including by physical inspection, test drive and, if you wish, an inspection by an
          independent examiner of your choosing at your cost. We will make any vehicle in our possession
          available for that purpose during business hours.
        </p>
      </>
    ),
  },
  {
    id: "photography", n: "05", title: "Photography and media",
    body: (
      <p>
        Images and video walkarounds are illustrative. Where a unit is still in transit, images may show a
        comparable vehicle of the same model, year and grade rather than the exact chassis. Colour rendering
        varies by screen. Trim, wheels and accessories shown may differ from the unit delivered. The
        authoritative description of what you are buying is the specification set out in your sale invoice.
      </p>
    ),
  },
  {
    id: "accounts", n: "06", title: "Accounts, wishlist, price alerts and notifications", tone: "sky",
    body: (
      <>
        <p>
          You are responsible for the accuracy of the details in your account and for keeping your credentials
          confidential. Tell us immediately at sales@tescoauto.co.ke if you believe your account has been
          accessed without your authority. We log account creation, sign-ins, device and IP data and display
          that activity in your notifications panel as a security measure.
        </p>
        <p>
          Wishlist entries and price alerts do not reserve a vehicle, hold a price or create any priority. A
          price alert is a courtesy notification only. You may switch alert channels or turn them off at any
          time under Profile &amp; alerts, and marketing messages always carry an opt-out.
        </p>
      </>
    ),
  },
  {
    id: "reservation", n: "07", title: "Online reservation and deposits", tone: "flame",
    plain: "KES 50,000 holds a car for 7 days. It is refundable if you cancel inside that window, and is applied to the price if you buy.",
    body: (
      <>
        <p>
          A reservation deposit of KES 50,000 places a hold on a specific vehicle for seven (7) calendar days
          from receipt of funds. During the hold we will not sell that vehicle to another buyer.
        </p>
        <LegalList
          items={[
            "The deposit is applied in full against the purchase price if the sale completes.",
            "The deposit is refunded in full if you cancel in writing within the 7-day hold, or if we cancel, cannot deliver the reserved vehicle, or the vehicle fails inspection on arrival.",
            "The deposit is refunded in full where an imported unit is denied entry or registration for a reason attributable to us.",
            "The deposit may be forfeited, in whole or in part up to our documented direct costs, where you fail to complete after the hold expires having confirmed in writing that you intend to proceed, or where you have provided false information in an anti-money-laundering or financing check.",
          ]}
        />
        <p>
          Refunds are made by the same method and to the same account from which payment was received, within
          fourteen (14) days of the refund becoming due. We do not pay interest on deposits.
        </p>
      </>
    ),
  },
  {
    id: "buy-online", n: "08", title: "Buying online, payment and passing of title", tone: "flame",
    plain: "You own the car when the money has actually cleared and we have signed the transfer — not when you press pay.",
    body: (
      <>
        <p>
          Accepted payment methods are M-Pesa (Paybill 400 200), bank transfer to our disclosed account, and
          bank escrow for higher-value units. We do not accept cash above the threshold permitted by law, and
          we do not accept payment from a third party unrelated to the buyer without prior written approval
          and source-of-funds evidence.
        </p>
        <p>
          Title to a vehicle passes to you only when the full purchase price and any applicable Import
          Charges have irrevocably cleared and the NTSA transfer has been initiated in your name. Risk passes
          on handover under clause 14. Until title passes, the vehicle remains our property even if it is in
          your possession.
        </p>
        <p>
          Any payment instruction you receive that differs from the account details on your invoice should be
          treated as fraudulent. Verify by calling {"+254 720 448 190"} before transferring. We are not liable
          for funds sent to accounts we did not issue in writing.
        </p>
      </>
    ),
  },
  {
    id: "pricing", n: "09", title: "Prices, taxes and monthly figures",
    body: (
      <>
        <p>
          Prices are quoted in Kenya Shillings and, unless the listing states otherwise, are inclusive of VAT
          where VAT applies and of duty already paid on units physically in Kenya. Units marked in transit are
          quoted exclusive of Import Charges, which are assessed and disclosed to you before payment under
          clause 12.
        </p>
        <p>
          Any "from KES X per month" figure shown alongside a price is an arithmetic illustration produced by
          the Estimator Tools. It is not a quotation, an offer of credit, or a representation that credit will
          be granted to you on those terms.
        </p>
      </>
    ),
  },
  {
    id: "financing", n: "10", title: "Financing is a referral, not lending by us", tone: "sky",
    plain: "We introduce you to banks. They decide, they set the rate, and their contract is with you, not us.",
    body: (
      <>
        <p>
          Tesco Auto is not a bank, a licensed credit provider or a credit reference bureau. Where you use the
          financing application on this site we act solely as an introducer to third-party lenders, currently
          including NCBA Asset Finance, Absa Vehicle Loan, Stanbic Vehicle &amp; Asset Finance and Co-operative
          Bank Asset Finance.
        </p>
        <p>
          Each lender assesses affordability, security and creditworthiness on its own criteria, sets its own
          rate, fees and term, and contracts directly with you. We do not guarantee approval, a rate, a
          deposit level, a term or a timeline, and we are not responsible for a lender's decision, delay,
          pricing, default enforcement or repossession. We may receive a commission from a lender for a
          successful introduction; ask us and we will disclose it.
        </p>
        <p>
          You authorise us to share the information and documents you submit in a financing application with
          the lender or lenders you select, for the purpose of that application only, as described in our{" "}
          <T>Privacy Policy</T>.
        </p>
      </>
    ),
  },
  {
    id: "insurance", n: "11", title: "Insurance is a referral and quotes are indicative", tone: "acacia",
    body: (
      <>
        <p>
          We are not an insurer. Insurance offers displayed from Jubilee Allianz, APA Insurance, Britam and
          CIC General are indicative rates supplied by those underwriters or their agents. Any premium shown
          by the quote widget is an estimate based on the vehicle value and cover type you enter and is
          subject to underwriting, vehicle valuation, your claims history and the insurer's own terms.
        </p>
        <p>
          The insurance contract is between you and the insurer. Cover begins only when the insurer accepts
          the risk and you have paid the premium; a quote on this site does not place you on cover. It is your
          responsibility to hold valid third-party cover before driving any vehicle on a public road.
        </p>
      </>
    ),
  },
  {
    id: "estimators", n: "12", title: "Estimator tools are estimates, not offers", tone: "gold",
    plain: "Calculators on this site are arithmetic, not promises. Firm numbers come in writing after inspection or assessment.",
    body: (
      <>
        <p>
          The loan and EMI calculator, trade-in estimator, delivery calculator, insurance quote widget and
          import charge calculator produce indicative figures from the assumptions you enter and from rates
          current at the time. They exclude, unless expressly shown, lender arrangement fees, excise on fees,
          tracking devices, comprehensive insurance, demurrage, currency movement and statutory rate changes.
        </p>
        <p>
          A trade-in range shown online becomes a firm offer only after a physical inspection at our Kiambu
          Road workshop, and a firm written trade-in offer is valid for fourteen (14) days from issue and is
          conditional on the vehicle being presented in the condition inspected, with a clean logbook, no
          outstanding finance, and no structural or flood damage discovered subsequently.
        </p>
      </>
    ),
  },
  {
    id: "import", n: "13", title: "Import, clearing and statutory charges", tone: "clay",
    plain: "Duty and port charges are the government's, not ours. We assess them before you pay and pass them through at cost.",
    body: (
      <>
        <p>
          Where you buy an imported unit, we assess the Import Charges and issue that assessment to you in
          writing before you are asked to pay them. Import Charges are statutory or third-party charges and
          are passed through at cost; our own service fee for clearing is shown as a separate line.
        </p>
        <LegalList
          items={[
            "Kenyan law permits import of a vehicle only where it is less than eight (8) years old from the year of first registration. We will not accept an order that cannot lawfully be registered.",
            "KRA assesses duty on its own valuation template. Where KRA's valuation exceeds our assessment, the difference is payable by you; where it is lower, the difference is credited or refunded to you.",
            "Statutory rate changes, tariff changes and exchange-rate movement between order and clearing are for your account, because we cannot fix a government rate.",
            "KPA allows a limited number of free storage days. Demurrage and storage accruing because you have not paid an assessed charge, or have not supplied a document we requested, are for your account.",
            "You must supply your KRA PIN, identification and any document required for clearing and NTSA registration. Delay in supplying these delays clearing and may cause storage charges.",
          ]}
        />
        <p>
          We are not liable for delay, damage or loss caused by a shipping line, port authority, customs
          authority, inspection agency, weather, congestion, strike or vessel diversion, but we will pursue
          the responsible party and any marine insurance claim on your behalf and keep you informed.
        </p>
      </>
    ),
  },
  {
    id: "tracking", n: "14", title: "Live tracking data is provided as is", tone: "sky",
    plain: "The vessel map and ETA come from third-party AIS feeds. They are indicative and not a delivery guarantee.",
    body: (
      <p>
        Vessel positions, voyage stages, port arrival estimates and ETAs shown on the Shipping page and in
        your Customer Panel are supplied by shipping lines and third-party AIS providers and are displayed{" "}
        <T>as is</T>. Feeds are delayed, occasionally inaccurate, and subject to gaps at sea. Nothing shown by
        the tracker constitutes a warranty of an arrival, clearing or delivery date, and no liability arises
        from reliance on a stage or ETA displayed. Committed dates are those given to you in writing by our
        clearing desk.
      </p>
    ),
  },
  {
    id: "delivery", n: "15", title: "Delivery, handover and passing of risk",
    body: (
      <>
        <p>
          Delivery is by collection at Westlands or Kiambu Road, or by covered transport to a location you
          nominate at the fee quoted. Delivery timescales are estimates. Risk in the vehicle passes to you on
          handover, being the point at which you or your nominee signs the handover sheet and takes the keys.
        </p>
        <p>
          Inspect the vehicle at handover. Note any transit damage, missing item or discrepancy on the
          handover sheet at that time, or notify us in writing within twenty-four (24) hours with
          photographs. Claims for cosmetic transit damage raised after that window cannot be verified against
          our pre-dispatch condition record and may be declined.
        </p>
      </>
    ),
  },
  {
    id: "warranty", n: "16", title: "Warranty, exclusions and your statutory rights", tone: "acacia",
    plain: "Six months on engine and gearbox, twelve on hybrid batteries. Wear items are excluded. Your rights under Kenyan consumer law still stand.",
    body: (
      <>
        <p>
          Used vehicles are supplied with a limited warranty of six (6) months or 10,000 km, whichever occurs
          first, on the engine and gearbox, and twelve (12) months on a hybrid or electric traction battery
          pack, as stated on your invoice.
        </p>
        <LegalTable
          head={["Covered", "Excluded"]}
          rows={[
            ["Internal engine and gearbox components", "Wear items: pads, discs, tyres, wipers, bulbs, filters, belts, clutch"],
            ["Hybrid / EV traction battery pack and inverter", "Damage from accident, misuse, overloading, racing or off-road use beyond design"],
            ["Manufacturing and assembly defects present at handover", "Damage from contaminated fuel, water ingress, flooding or unauthorised modification"],
            ["Defects reported during the warranty period", "Consequential loss, hire costs, loss of profit or loss of use"],
          ]}
        />
        <p>
          The first two services must be carried out at our Kiambu Road workshop to keep the warranty live;
          thereafter any NTSA-registered garage is acceptable provided you retain invoices. Nothing in this
          clause excludes or limits rights you have under the Consumer Protection Act 2012 or any other
          Kenyan law that cannot lawfully be excluded.
        </p>
      </>
    ),
  },
  {
    id: "service-parts", n: "17", title: "Servicing, spare parts and roadside assistance",
    body: (
      <>
        <p>
          Service bookings are confirmed subject to workshop capacity. Quoted times are estimates; we will
          call you before carrying out work beyond the booked scope or cost. Vehicles left with us beyond
          three days after completion may attract storage. We hold a lien over a vehicle for unpaid service
          charges to the extent permitted by law.
        </p>
        <p>
          Spare parts are sold with the manufacturer's or importer's warranty where one exists. Unopened,
          unfitted parts in resaleable condition may be returned within seven (7) days with the receipt.
          Electrical parts, fluids and special-order items are non-returnable once supplied. Fitment is your
          responsibility unless we fitted the part.
        </p>
        <p>
          Roadside assistance is provided by AA Kenya under AA Kenya's own membership terms and service
          limits. We arrange and pay for the cover described on your invoice; we do not perform the recovery
          and are not liable for AA Kenya's response times or acts.
        </p>
      </>
    ),
  },
  {
    id: "test-drive", n: "18", title: "Test drives", tone: "clay",
    body: (
      <>
        <p>
          To test drive you must present a valid Kenyan driving licence or accepted international permit and a
          national ID or passport, be aged 25 or over for units above KES 7M, and be sober. A member of staff
          may accompany you and may end the drive at any time.
        </p>
        <p>
          Our motor policy covers the vehicle during an authorised test drive, but you remain responsible for
          the policy excess, for any traffic offence, speed camera or parking penalty incurred during the
          drive, and for the full cost of damage caused by driving under the influence, racing, off-road use
          or use outside the agreed route.
        </p>
      </>
    ),
  },
  {
    id: "conduct", n: "19", title: "Acceptable use, reviews and intellectual property",
    body: (
      <>
        <p>
          You may not scrape, crawl, mirror or bulk-copy listings or images; probe or bypass access controls;
          create accounts using another person's identity; submit a fake, incentivised or competitor-authored
          review; or use the site to launder funds or to place an order you have no intention of completing.
          We may suspend or close an account for any of these.
        </p>
        <p>
          Where you post a review or photograph, you confirm it is your own honest experience and you grant us
          a non-exclusive, royalty-free licence to display, excerpt and reproduce it in our marketing with
          your first name and last initial. We moderate for unlawful content and personal data, we do not edit
          a rating, and we do not delete a negative review because it is negative.
        </p>
        <p>
          The site, our name, logo, photography, written descriptions, charge templates and layout are our
          intellectual property or licensed to us. Nothing on the site transfers any right in them to you.
          Third-party marks — manufacturer, lender, insurer, shipping-line — belong to their owners and are
          used for identification only.
        </p>
      </>
    ),
  },
  {
    id: "liability", n: "20", title: "Limitation of liability and indemnity", tone: "flame",
    plain: "We stand behind the car we sold you. We are not liable for lost profit, or for what a bank, insurer, port or shipping line does — and we never exclude liability for death or injury caused by our negligence.",
    body: (
      <>
        <p>
          Our total aggregate liability arising out of or in connection with a transaction is limited to the
          purchase price actually paid by you for the vehicle, part or service to which the claim relates.
        </p>
        <p>
          We are not liable for indirect or consequential loss, loss of profit, loss of business, loss of use,
          hire or substitute-vehicle costs, or loss arising from the act, omission, delay or decision of a
          third party including a lender, insurer, KRA, KPA, NTSA, shipping line, AIS provider, payment
          provider, courier or independent inspector.
        </p>
        <p>
          Nothing in these terms excludes or limits our liability for death or personal injury caused by our
          negligence, for fraud or fraudulent misrepresentation, or for any liability that cannot lawfully be
          excluded or limited under Kenyan law.
        </p>
        <p>
          You indemnify us against loss, penalty or claim arising from your breach of these terms, from
          information you supplied that was false or incomplete, or from your use of a vehicle after handover.
        </p>
      </>
    ),
  },
  {
    id: "aml", n: "21", title: "Anti-money-laundering and sanctions checks",
    body: (
      <p>
        As a dealer in high-value goods we are required to conduct customer due diligence. We may request
        identification, KRA PIN, proof of address, source-of-funds evidence and beneficial-ownership details,
        and we may decline or unwind a transaction, without liability for consequential loss, where those
        checks are not satisfied or where a transaction appears to breach the Proceeds of Crime and
        Anti-Money Laundering Act 2009 or applicable sanctions. We are obliged to report suspicious
        transactions to the Financial Reporting Centre and may not be able to tell you that we have done so.
      </p>
    ),
  },
  {
    id: "force-majeure", n: "22", title: "Force majeure",
    body: (
      <p>
        Neither party is in breach for a delay or failure caused by an event beyond its reasonable control,
        including port closure or congestion, customs system outage, vessel loss or diversion, strike, civil
        unrest, epidemic, extreme weather, flooding of a transport corridor, fuel shortage, or a change in
        law. Where such an event continues for more than sixty (60) days, either party may cancel the
        affected order and we will refund sums received less costs already irrecoverably incurred on your
        instruction.
      </p>
    ),
  },
  {
    id: "complaints", n: "23", title: "Complaints, disputes and governing law", tone: "sky",
    body: (
      <>
        <p>
          Raise a complaint with the branch that handled your transaction, or in writing to
          sales@tescoauto.co.ke. We acknowledge within three (3) working days and aim to resolve or escalate
          within twenty-one (21) days. Unresolved complaints escalate to the Managing Director at the
          Westlands head office.
        </p>
        <p>
          If a dispute remains unresolved after that process, the parties will attempt mediation in Nairobi in
          good faith for thirty (30) days. Failing settlement, the dispute is referred to arbitration by a
          single arbitrator under the Arbitration Act 1995, seated in Nairobi, in English. Nothing prevents
          either party seeking urgent injunctive relief from the Kenyan courts, or you pursuing a remedy
          before a consumer or regulatory body.
        </p>
        <p>
          These terms are governed by the laws of Kenya and, subject to the arbitration provision above, the
          courts at Nairobi have exclusive jurisdiction.
        </p>
      </>
    ),
  },
  {
    id: "changes", n: "24", title: "Amendment, severability and entire agreement",
    body: (
      <>
        <p>
          We may amend these terms. The version in force at the date of your invoice governs that
          transaction; continued use of the site after an amendment is published constitutes acceptance for
          future transactions. Material changes are notified in your Customer Panel.
        </p>
        <p>
          If a provision is held unenforceable, it is severed and the rest remains in force. Our failure to
          enforce a provision is not a waiver of it. These terms, together with your invoice, any written
          warranty and our Privacy Policy, form the entire agreement between us and supersede any prior oral
          representation.
        </p>
      </>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      eyebrow="Legal · Terms of Service"
      title="Terms of Service"
      lead="The rules that govern buying, financing, importing, servicing and using this site. Written to be read, not to be hidden behind."
      updated="8 March 2026"
      emblem={<Emblem />}
      clauses={CLAUSES}
      officer={{
        role: "Legal & compliance",
        name: "Ken Mutiso, Head of Clearing & Compliance",
        email: "legal@tescoauto.co.ke",
      }}
    />
  );
}
