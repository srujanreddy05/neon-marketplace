import { useState } from 'react';
import {
  Handshake,
  Compass,
  Mail,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Globe,
  ShieldCheck,
  Info,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import EnquiryForm from './EnquiryForm';

const FAQ_ITEMS = [
  {
    q: 'Are product prices shown on NEON confirmed quotations?',
    a: 'No. Catalog figures are indicative USD estimates for initial comparison only. Confirmed pricing, currency, validity window, and payment terms are issued solely inside a formal quotation.',
  },
  {
    q: 'What Incoterms standard is used in RFQ forms and guides?',
    a: 'Forms and reference guides use all 11 standard rules from Incoterms 2020 (EXW, FCA, FAS, FOB, CFR, CIF, CPT, CIP, DAP, DPU, and DDP).',
  },
  {
    q: 'Which files can I attach to RFQ, bulk, or sourcing requests?',
    a: 'Up to 5 MB per enquiry in PDF, DOC, DOCX, PNG, JPG, JPEG, CSV, XLSX, or TXT format. Files upload via Multer on the backend and appear inside Section 54 enquiry tracking.',
  },
  {
    q: 'Why does a newly registered supplier or listing stay hidden initially?',
    a: 'New suppliers start with "pending" verification and new product submissions start with "pending" approval. Public catalog routes show only verified suppliers and approved listings.',
  },
  {
    q: 'How do I track an enquiry after submitting it?',
    a: 'Copy the reference code shown in the confirmation card (e.g. NEON-RFQ-...) and enter it with the same email address inside Section 54 to load live status updates from MongoDB.',
  },
  {
    q: 'Should I file customs documents using the 4-digit HS heading shown in Section 33?',
    a: 'No. The 4-digit headings are preliminary reference values for demo discovery. Verify the full national tariff line, duties, and permits with a licensed customs broker before filing.',
  },
  {
    q: 'Are the multi-currency values in Section 52 live FX rates?',
    a: 'No. Section 52 uses editable static reference rates for approximate preview calculations. Always confirm final currency rates with your bank or supplier quotation.',
  },
  {
    q: 'Are the client testimonials, supplier badges, and stats real companies?',
    a: 'No. Seeded listings and supplier records are explicitly marked as Demo data for portfolio evaluation, and unverified testimonials and case studies are intentionally omitted.',
  },
];

export default function SupportAndFooter({
  categories = [],
  products = [],
  onSubmitted,
  onJumpToTrack,
  onJump,
}) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      {/* Sections 60 & 61: Partnership Enquiry + Sourcing Assistance */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 md:px-10 lg:grid-cols-2">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <SectionHeader
              number="60"
              title="Partnership Enquiry"
              subtitle="Reach out regarding freight forwarder, inspection, trade-finance, or regional sourcing collaborations."
              action={<Handshake size={20} className="text-[#ff6a00]" />}
            />
            <EnquiryForm
              type="partner"
              compact
              categories={categories}
              products={products}
              onSubmitted={onSubmitted}
              onTrackClick={onJumpToTrack}
            />
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <SectionHeader
              number="61"
              title="Sourcing Assistance Request"
              subtitle="Request help shortlisting suppliers, coordinating MOQs, or preparing product requirements for global trade."
              action={<Compass size={20} className="text-[#ff6a00]" />}
            />
            <EnquiryForm
              type="assistance"
              compact
              categories={categories}
              products={products}
              onSubmitted={onSubmitted}
              onTrackClick={onJumpToTrack}
            />
          </div>
        </div>
      </section>

      {/* Section 62: Contact & Trade Support */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="62"
          title="Contact & Trade Support"
          subtitle="Send general marketplace questions or escalate an active enquiry reference directly into MongoDB."
          action={<Mail size={20} className="text-[#ff6a00]" />}
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-gray-200 bg-[#14143c] p-6 text-xs text-white shadow-sm">
            <h4 className="text-base font-bold">NEON Trade Support Desk</h4>
            <p className="mt-2 leading-relaxed text-gray-300">
              Submit enquiries through the form to generate a trackable <span className="font-mono text-[#ff9500]">NEON-CONTACT-...</span> reference code inside Section 54.
            </p>
            <div className="mt-5 space-y-2.5 text-gray-200">
              <p className="flex items-start gap-2">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400" />
                <span>Saved securely to MongoDB with status lookup.</span>
              </p>
              <p className="flex items-start gap-2">
                <Info size={15} className="mt-0.5 shrink-0 text-[#ff9500]" />
                <span>Demo build: corporate office address, phone lines, and registration numbers are intentionally omitted.</span>
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
            <EnquiryForm
              type="contact"
              compact
              categories={categories}
              products={products}
              onSubmitted={onSubmitted}
              onTrackClick={onJumpToTrack}
            />
          </div>
        </div>
      </section>

      {/* Section 63: FAQ Accordion */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-4xl px-4 md:px-10">
          <SectionHeader
            number="63"
            title="Frequently Asked Questions"
            subtitle="Clear answers on indicative pricing, Incoterms 2020, document uploads, supplier approval, and demo data."
            action={<HelpCircle size={20} className="text-[#ff6a00]" />}
          />
          <div className="space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#14143c] hover:bg-orange-50/40"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp size={17} className="shrink-0 text-[#ff6a00]" />
                    ) : (
                      <ChevronDown size={17} className="shrink-0 text-gray-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-gray-100 px-5 py-3.5 text-xs leading-relaxed text-gray-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 64: Corporate Footer */}
      <footer id="section-64" className="scroll-mt-6 bg-[#14143c] pt-12 pb-16 text-gray-300">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 text-lg font-extrabold text-white">
                <Globe size={20} className="text-[#ff9500]" />
                <span>NEON</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-gray-400">
                International B2B export-import product discovery, RFQ workflow, supplier onboarding, and trade reference platform (64-section demo build).
              </p>
              <span className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#ff9500]">
                Demo Marketplace • Verified Data Integrity
              </span>
            </div>

            <div>
              <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
                Marketplace
              </h5>
              <ul className="space-y-2 text-xs">
                {[
                  ['Global Discovery (01)', 'section-01'],
                  ['Categories (03)', 'section-03'],
                  ['Featured Products (04)', 'section-04'],
                  ['Verified Suppliers (09)', 'section-09'],
                  ['Advanced Catalog (19)', 'section-19'],
                  ['Comparison Table (20)', 'section-20'],
                ].map(([label, id]) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onJump?.(id)}
                      className="hover:text-[#ff9500]"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
                Trade &amp; Tools
              </h5>
              <ul className="space-y-2 text-xs">
                {[
                  ['HS Codes (33)', 'section-33'],
                  ['Incoterms 2020 (34)', 'section-34'],
                  ['Secure Trade Process (43)', 'section-43'],
                  ['Smart Discovery (47)', 'section-47'],
                  ['Data Sheets (51)', 'section-51'],
                  ['Currency & Language (52–53)', 'section-52'],
                ].map(([label, id]) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onJump?.(id)}
                      className="hover:text-[#ff9500]"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
                Support &amp; Accounts
              </h5>
              <ul className="space-y-2 text-xs">
                {[
                  ['Submit RFQ (29)', 'section-29'],
                  ['Track Enquiry (54)', 'section-54'],
                  ['Buyer Dashboard (55)', 'section-55'],
                  ['Supplier Dashboard (56)', 'section-56'],
                  ['Contact Support (62)', 'section-62'],
                  ['FAQ (63)', 'section-63'],
                ].map(([label, id]) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onJump?.(id)}
                      className="hover:text-[#ff9500]"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[11px] text-gray-400 sm:flex-row sm:items-center">
            <p>© 2026 NEON Global Marketplace — Demo build. No real corporate endorsements or confirmed quotations implied.</p>
            <p className="font-mono text-gray-500">Sections 01–64 Complete</p>
          </div>
        </div>
      </footer>
    </>
  );
}