// Structured reference content for Sections 32–46 (no fabricated statistics or claims)

export const INCOTERMS_GUIDE = [
  {
    code: 'EXW',
    name: 'Ex Works',
    mode: 'any',
    riskTransfer: 'At seller premises when goods are made available',
    note: 'Buyer handles export clearance, loading, freight, insurance, and import formalities.',
  },
  {
    code: 'FCA',
    name: 'Free Carrier',
    mode: 'any',
    riskTransfer: 'When goods are handed to buyer-nominated carrier',
    note: 'Seller completes export clearance; widely used for containerized multimodal cargo.',
  },
  {
    code: 'FAS',
    name: 'Free Alongside Ship',
    mode: 'sea',
    riskTransfer: 'Alongside the named vessel at port of shipment',
    note: 'Common for break-bulk or non-containerized sea cargo; buyer handles vessel loading.',
  },
  {
    code: 'FOB',
    name: 'Free On Board',
    mode: 'sea',
    riskTransfer: 'Once goods are loaded on board the vessel',
    note: 'Seller clears export and loads ship; buyer arranges main ocean freight and insurance.',
  },
  {
    code: 'CFR',
    name: 'Cost and Freight',
    mode: 'sea',
    riskTransfer: 'On board the vessel at port of shipment',
    note: 'Seller pays ocean freight to destination port, but risk passes to buyer upon loading.',
  },
  {
    code: 'CIF',
    name: 'Cost, Insurance & Freight',
    mode: 'sea',
    riskTransfer: 'On board the vessel at port of shipment',
    note: 'Seller covers ocean freight and minimum marine insurance to named destination port.',
  },
  {
    code: 'CPT',
    name: 'Carriage Paid To',
    mode: 'any',
    riskTransfer: 'When handed to the first carrier',
    note: 'Seller pays carriage to named destination; risk transfers earlier at first carrier handoff.',
  },
  {
    code: 'CIP',
    name: 'Carriage & Insurance Paid To',
    mode: 'any',
    riskTransfer: 'When handed to the first carrier',
    note: 'Like CPT, plus seller provides cargo insurance (typically broader Institute Cargo Clauses A).',
  },
  {
    code: 'DAP',
    name: 'Delivered at Place',
    mode: 'any',
    riskTransfer: 'At named destination ready for unloading',
    note: 'Seller covers transport to destination; buyer handles unloading and import duties/clearance.',
  },
  {
    code: 'DPU',
    name: 'Delivered at Place Unloaded',
    mode: 'any',
    riskTransfer: 'Once unloaded at the named destination',
    note: 'Only Incoterms 2020 rule requiring the seller to unload goods at destination.',
  },
  {
    code: 'DDP',
    name: 'Delivered Duty Paid',
    mode: 'any',
    riskTransfer: 'At named destination cleared for import',
    note: 'Maximum seller responsibility, including import customs clearance, duties, and local taxes.',
  },
];

export const SHIPPING_MODES = [
  {
    key: 'ocean',
    title: 'Ocean Freight (FCL & LCL)',
    summary: 'Primary mode for bulk commodities, machinery, tiles, and full/consolidated container loads.',
    handling: 'Container sealing, ISPM-style wooden crating, palletization, and moisture-barrier liners.',
    transitNote: 'Transit duration varies by origin/destination port pair, transshipment, and customs release.',
  },
  {
    key: 'air',
    title: 'Air Freight',
    summary: 'Suited for urgent samples, compact electronics, medical equipment, and high-value spares.',
    handling: 'Shock-absorbent cartons, battery/hazmat screening where applicable, and airport-to-airport handoff.',
    transitNote: 'Usually faster than sea cargo; actual schedule depends on airline routing and clearance.',
  },
  {
    key: 'road',
    title: 'Road Freight',
    summary: 'First-mile factory pickup, last-mile delivery, and regional cross-border trucking lanes.',
    handling: 'Tarpaulin flatbeds, strapped pallets, and tail-lift or crane unloading coordination.',
    transitNote: 'Depends on inland distance, border crossings, and destination receiving slot.',
  },
  {
    key: 'rail',
    title: 'Rail & Multimodal Freight',
    summary: 'Inland container depot (ICD) transfers connecting factories with seaports across major corridors.',
    handling: 'Intermodal containers and cargo lashing gear for steady bulk transit.',
    transitNote: 'Timings depend on rail slot availability, port cutoffs, and inland customs examination.',
  },
];

export const CUSTOMS_DOCS = [
  {
    title: 'Commercial Invoice & Packing List',
    detail: 'Itemized buyer/seller details, HS codes, quantities, agreed Incoterm, unit values, carton counts, and gross/net weights.',
  },
  {
    title: 'Certificate of Origin',
    detail: 'Attests where goods were manufactured or produced; may be required for customs verification or preferential tariff claims.',
  },
  {
    title: 'Bill of Lading (B/L) / Air Waybill (AWB)',
    detail: 'Carrier transport document confirming shipment receipt and cargo routing for sea (B/L) or air (AWB) movements.',
  },
  {
    title: 'Export & Import Customs Declarations',
    detail: 'Statutory filings submitted to origin and destination customs authorities (e.g., Shipping Bill / Bill of Entry equivalents).',
  },
  {
    title: 'Product-Specific Permits & Certificates',
    detail: 'Phytosanitary, health/medical approvals, safety data sheets (SDS), or inspection reports depending on product and importing country.',
  },
];

export const PAYMENT_TERMS = [
  {
    title: 'Bank Transfer (Telegraphic Transfer / T/T)',
    detail: 'Standard B2B settlement between registered corporate bank accounts, typically paired with milestone invoices.',
  },
  {
    title: 'Advance Payment Arrangements',
    detail: 'Partial deposit prior to production or dispatch (with balance settled against shipping documents), agreed directly in writing.',
  },
  {
    title: 'Letter of Credit (LC)',
    detail: 'Bank-backed documentary payment option where supported by the supplier, buyer bank, and order value.',
  },
  {
    title: 'Documentary Collection (D/P or D/A)',
    detail: 'Banks exchange shipping documents against payment or acceptance where mutually agreed for eligible trade lanes.',
  },
  {
    title: 'Agreed Transaction Terms',
    detail: 'Catalog figures remain indicative only. Currency, validity window, bank charges, and final terms are confirmed solely on the formal quotation.',
  },
];

export const QA_ITEMS = [
  {
    title: 'Product Quality Inspection',
    detail: 'Dimension, visual finish, labeling, quantity, and packaging verification against agreed purchase order specifications.',
  },
  {
    title: 'Pre-Shipment Inspection (PSI)',
    detail: 'Optional independent third-party inspection coordinated before container sealing and factory dispatch.',
  },
  {
    title: 'Product Testing',
    detail: 'Laboratory or batch testing arranged when required by the buyer specification or destination-market regulation.',
  },
  {
    title: 'Quality Documentation',
    detail: 'Genuine mill test certificates, calibration sheets, or SDS attached only when issued and verifiable for the specific lot.',
  },
  {
    title: 'Destination-Market Requirements',
    detail: 'Confirm labeling language, electrical voltage, medical permits, and import standards before placing production orders.',
  },
];

export const WHY_NEON_ITEMS = [
  {
    title: 'International Sourcing Support',
    detail: 'Structured discovery across 16 B2B categories with keyword, origin, MOQ, and trade-direction filters.',
  },
  {
    title: 'Global Business Connectivity',
    detail: 'Single workspace linking international buyers, importers, exporters, and verified manufacturing profiles.',
  },
  {
    title: 'Supplier Coordination',
    detail: 'Role-based onboarding, verification workflow, and structured RFQ routing tied to database records.',
  },
  {
    title: 'Export-Import Assistance',
    detail: 'Reference guidance covering HS classification, Incoterms 2020, customs paperwork, and payment structures.',
  },
  {
    title: 'Logistics Coordination',
    detail: 'Multimodal freight planning notes across ocean, air, road, and rail cargo handoffs.',
  },
  {
    title: 'Dedicated Customer Support',
    detail: 'Trackable enquiries with unique reference codes and direct escalation channels for trade queries.',
  },
];

export const TRADE_PROCESS_STEPS = [
  { step: '01', title: 'Product Discovery', detail: 'Browse categories, filter specs, compare listings, and shortlist.' },
  { step: '02', title: 'Buyer Enquiry', detail: 'Submit RFQ, bulk, or sourcing request with optional spec files.' },
  { step: '03', title: 'Supplier Coordination', detail: 'Review product specifications, MOQ, packing, and verification status.' },
  { step: '04', title: 'Quotation', detail: 'Receive confirmed unit price, Incoterm, currency, and validity date.' },
  { step: '05', title: 'Order Confirmation', detail: 'Align purchase order, payment terms, and inspection checkpoints.' },
  { step: '06', title: 'Documentation', detail: 'Prepare invoice, packing list, origin certificate, and permits.' },
  { step: '07', title: 'Shipping Coordination', detail: 'Book ocean, air, road, or rail freight and export clearance.' },
  { step: '08', title: 'Delivery', detail: 'Destination customs release, cargo receipt, and order closeout.' },
];