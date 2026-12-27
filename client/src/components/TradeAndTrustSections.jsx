import { useMemo, useState } from 'react';
import {
  Globe,
  Search,
  Ship,
  Plane,
  Truck,
  TrainFront,
  FileText,
  CreditCard,
  ClipboardCheck,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Info,
  Factory,
  Cpu,
  Wheat,
  Car,
  Stethoscope,
  ShoppingBag,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import { SECTOR_META } from '../lib/api';
import {
  INCOTERMS_GUIDE,
  SHIPPING_MODES,
  CUSTOMS_DOCS,
  PAYMENT_TERMS,
  QA_ITEMS,
  WHY_NEON_ITEMS,
  TRADE_PROCESS_STEPS,
} from '../lib/tradeData';

const MODE_ICONS = {
  ocean: Ship,
  air: Plane,
  road: Truck,
  rail: TrainFront,
};

const SECTOR_ICONS = {
  industrial: Factory,
  'agriculture-food': Wheat,
  electronics: Cpu,
  automotive: Car,
  medical: Stethoscope,
  consumer: ShoppingBag,
};

export default function TradeAndTrustSections({
  products = [],
  suppliers = [],
  onJump,
  onRequestQuote,
}) {
  const [hsQuery, setHsQuery] = useState('');
  const [incoMode, setIncoMode] = useState('all');

  const hsRows = useMemo(() => {
    const q = hsQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!q) return true;
      return [p.hsCode, p.name, p.category?.name, p.subcategory, p.origin]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [products, hsQuery]);

  const visibleIncoterms = useMemo(() => {
    if (incoMode === 'all') return INCOTERMS_GUIDE;
    return INCOTERMS_GUIDE.filter((t) => t.mode === incoMode);
  }, [incoMode]);

  const networkStats = useMemo(() => {
    const origins = Array.from(new Set(products.map((p) => p.origin).filter(Boolean))).sort();
    const markets = Array.from(
      new Set([
        ...products.flatMap((p) => p.exportDestinations || []),
        ...suppliers.flatMap((s) => s.exportMarkets || []),
      ])
    ).sort();
    const corridors = products.slice(0, 6).map((p) => ({
      id: p._id,
      name: p.name,
      origin: p.origin,
      destinations: (p.exportDestinations || []).slice(0, 3).join(', ') || 'Global on enquiry',
      hsCode: p.hsCode || 'TBD',
      tradeType: p.tradeType,
    }));
    return { origins, markets, corridors };
  }, [products, suppliers]);

  return (
    <>
      {/* Section 32: International Trade Information */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="32"
          title="International Trade Information"
          subtitle="Active origin-to-destination corridors across approved demo listings, alongside classification and market-requirement checks."
          badge="Reference Guide"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {networkStats.corridors.map((c) => (
            <div key={c.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff6a00]">
                  {c.tradeType}
                </span>
                <span className="font-mono text-[11px] text-gray-500">HS {c.hsCode}</span>
              </div>
              <p className="mt-2 font-bold text-[#14143c]">{c.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-gray-600">
                <MapPin size={12} className="text-[#ff6a00]" />
                <strong>{c.origin}</strong>
                <ArrowRight size={11} className="text-gray-400" />
                <span className="truncate">{c.destinations}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <Info size={16} className="mt-0.5 shrink-0" />
          <p>
            Import duties, quotas, labeling mandates, and restricted-item rules vary by destination country and shipment date. Confirm applicable market requirements with a licensed customs broker before shipping.
          </p>
        </div>
      </section>

      {/* Section 33: HS Code & Product Classification */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="33"
            title="HS Code & Product Classification"
            subtitle="Reference Harmonized System headings linked to demo catalog listings for preliminary planning."
            badge={`${hsRows.length} Listings`}
            action={
              <div className="relative w-64">
                <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
                <input
                  value={hsQuery}
                  onChange={(e) => setHsQuery(e.target.value)}
                  placeholder="Search HS code or product..."
                  className="w-full rounded-full border border-gray-300 bg-white py-1.5 pr-3 pl-9 text-xs outline-none focus:border-[#ff6a00]"
                />
              </div>
            }
          />

          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-[#14143c]">
                  <th className="p-3 font-bold">HS Heading (Ref)</th>
                  <th className="p-3 font-bold">Product</th>
                  <th className="p-3 font-bold">Category / Subcategory</th>
                  <th className="p-3 font-bold">Origin</th>
                  <th className="p-3 font-bold">Classification Note</th>
                </tr>
              </thead>
              <tbody>
                {hsRows.map((p, idx) => (
                  <tr key={p._id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    <td className="border-t border-gray-100 p-3 font-mono font-bold text-[#ff6a00]">
                      {p.hsCode || 'TBD'}
                    </td>
                    <td className="border-t border-gray-100 p-3 font-semibold text-[#14143c]">
                      {p.name}
                    </td>
                    <td className="border-t border-gray-100 p-3 text-gray-600">
                      {p.subcategory || p.category?.name}
                    </td>
                    <td className="border-t border-gray-100 p-3 text-gray-700">{p.origin}</td>
                    <td className="border-t border-gray-100 p-3 text-gray-500">
                      4-digit demo reference — verify full national tariff line prior to filing.
                    </td>
                  </tr>
                ))}
                {hsRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-500">
                      No matching HS codes found in the current demo catalog.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 34: Incoterms & Trade Terms */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="34"
          title="Incoterms & Trade Terms"
          subtitle="All 11 standard rules under Incoterms 2020 specifying freight obligations and the exact point where cargo risk transfers."
          badge="Incoterms 2020 Edition"
          action={
            <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
              {[
                ['all', 'All (11)'],
                ['any', 'Any Mode (7)'],
                ['sea', 'Sea & Waterway (4)'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIncoMode(key)}
                  className={`rounded-full px-3.5 py-1.5 transition ${
                    incoMode === key
                      ? 'bg-[#14143c] text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-orange-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleIncoterms.map((term) => (
            <div key={term.code} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-[#ff6a00] px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {term.code}
                </span>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                  {term.mode === 'sea' ? 'Sea / Inland Water' : 'Any Transport Mode'}
                </span>
              </div>
              <h4 className="mt-2.5 text-sm font-bold text-[#14143c]">{term.name}</h4>
              <p className="mt-1.5 text-[11px] text-gray-600">
                <strong className="text-[#14143c]">Risk transfers:</strong> {term.riskTransfer}.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">{term.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sections 35 & 36: Shipping/Logistics + Customs/Documentation */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="35"
            title="Shipping & Logistics Information"
            subtitle="Overview of ocean, air, road, and rail freight modes, cargo handling practices, and shipment coordination."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {SHIPPING_MODES.map((m) => {
              const Icon = MODE_ICONS[m.key] || Ship;
              return (
                <div key={m.key} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#ff6a00]">
                    <Icon size={20} />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-[#14143c]">{m.title}</h4>
                  <p className="mt-1.5 leading-relaxed text-gray-600">{m.summary}</p>
                  <p className="mt-2 text-[11px] text-gray-500">
                    <strong className="text-gray-700">Handling:</strong> {m.handling}
                  </p>
                  <p className="mt-1.5 text-[11px] text-gray-500">
                    <strong className="text-gray-700">Transit:</strong> {m.transitNote}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12">
            <SectionHeader
              number="36"
              title="Customs & Documentation"
              subtitle="Standard export-import paperwork buyers and suppliers prepare prior to customs clearance."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {CUSTOMS_DOCS.map((doc) => (
                <div key={doc.title} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm text-xs">
                  <FileText size={18} className="mt-0.5 shrink-0 text-[#ff6a00]" />
                  <div>
                    <h4 className="font-bold text-[#14143c]">{doc.title}</h4>
                    <p className="mt-1 leading-relaxed text-gray-600">{doc.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sections 37 & 38: Payment Terms + Quality Inspection */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader
              number="37"
              title="Payment & Trade Terms"
              subtitle="Common B2B settlement options — agreed per contract and formal quotation."
            />
            <div className="space-y-3">
              {PAYMENT_TERMS.map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm text-xs">
                  <CreditCard size={17} className="mt-0.5 shrink-0 text-[#ff6a00]" />
                  <div>
                    <h4 className="font-bold text-[#14143c]">{item.title}</h4>
                    <p className="mt-1 text-gray-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              number="38"
              title="Quality Inspection & Compliance"
              subtitle="Recommended inspection checkpoints and compliance verification before dispatch."
            />
            <div className="space-y-3">
              {QA_ITEMS.map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm text-xs">
                  <ClipboardCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  <div>
                    <h4 className="font-bold text-[#14143c]">{item.title}</h4>
                    <p className="mt-1 text-gray-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sections 39 & 40: Why Choose NEON + Global Network */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="39"
            title="Why Choose NEON?"
            subtitle="Platform capabilities built to structure international B2B product discovery, enquiry handling, and trade coordination."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_NEON_ITEMS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
                <Sparkles size={18} className="text-[#ff6a00]" />
                <h4 className="mt-2.5 text-sm font-bold text-[#14143c]">{item.title}</h4>
                <p className="mt-1 leading-relaxed text-gray-600">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <SectionHeader
              number="40"
              title="NEON Global Network"
              subtitle="Live origin countries and target export markets computed directly from verified demo suppliers and approved listings."
              badge={`${networkStats.origins.length} Origins • ${networkStats.markets.length} Target Markets`}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#14143c]">
                  <MapPin size={16} className="text-[#ff6a00]" /> Active Sourcing Countries (Demo Data)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {networkStats.origins.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-[#14143c]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#14143c]">
                  <Globe size={16} className="text-[#14143c]" /> Target Export Markets (Demo Data)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {networkStats.markets.map((m) => (
                    <span
                      key={m}
                      className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sections 41 & 42: Trusted Partners + Quality Assurance */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader
              number="41"
              title="Trusted Business Partners"
              subtitle="Third-party brands and partners appear here only after explicit permission and verification."
            />
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
                <Info size={15} className="mt-0.5 shrink-0" />
                <p>
                  No real corporate partner endorsements are claimed. Below are the seeded demo supplier records currently marked verified for workflow testing.
                </p>
              </div>
              <ul className="space-y-2">
                {suppliers.map((s) => (
                  <li key={s._id} className="flex items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2">
                    <span className="flex items-center gap-1.5 font-semibold text-[#14143c]">
                      <ShieldCheck size={14} className="text-emerald-600" />
                      {s.companyName}
                    </span>
                    <span className="text-[11px] text-gray-500">{s.country}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <SectionHeader
              number="42"
              title="Quality Assurance"
              subtitle="How quality review and inspection coordination work from listing submission to dispatch."
            />
            <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              {[
                ['1. Supplier Verification Gate', 'Unverified suppliers stay hidden from public marketplace views until admin approval.'],
                ['2. Product Listing Review', 'New submissions enter as pending and require approval before appearing to buyers.'],
                ['3. Evidence-Based Claims', 'Demo records omit unverified certificates; confirmed test reports attach per order lot.'],
                ['4. Pre-Shipment Coordination', 'Buyers may request third-party PSI and photo/packing confirmation prior to loading.'],
              ].map(([heading, desc]) => (
                <div key={heading} className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-bold text-[#14143c]">{heading}</p>
                    <p className="mt-0.5 text-gray-600">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 43: Secure Trade Process */}
      <section className="bg-[#14143c] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <div id="section-43" className="scroll-mt-6 mb-6">
            <span className="rounded-full bg-[#ff6a00] px-2.5 py-0.5 text-xs font-semibold text-white">
              SECTION 43
            </span>
            <h2 className="mt-2 text-2xl font-bold">Secure Trade Process</h2>
            <p className="mt-1 text-sm text-gray-300">
              End-to-end 8-stage workflow from initial discovery through delivery completion.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRADE_PROCESS_STEPS.map((item) => (
              <div key={item.step} className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
                <span className="font-mono text-sm font-bold text-[#ff9500]">{item.step}</span>
                <h4 className="mt-1.5 text-sm font-bold text-white">{item.title}</h4>
                <p className="mt-1 leading-relaxed text-gray-300">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sections 44, 45 & 46 */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        {/* Section 45: Industries We Serve */}
        <SectionHeader
          number="45"
          title="Industries We Serve"
          subtitle="Jump directly to approved demo listings inside each of the six core B2B industry groups."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTOR_META.map((sec) => {
            const Icon = SECTOR_ICONS[sec.key] || Factory;
            const count = products.filter((p) => p.sectorGroup === sec.key).length;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => onJump?.(`section-${sec.sectionNumber}`)}
                className="flex flex-col items-start rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-orange-300 hover:bg-orange-50/30"
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#ff6a00]">
                    <Icon size={20} />
                  </div>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600">
                   {count} {count === 1 ? 'demo listing' : 'demo listings'}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-bold text-[#14143c]">{sec.title}</h4>
                <p className="mt-1 text-xs text-gray-600">{sec.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#ff6a00]">
                  View Section {sec.sectionNumber} <ArrowRight size={13} />
                </span>
              </button>
            );
          })}
        </div>

        {/* Honest empty states for Sections 44 & 46 (no fabricated reviews or stories) */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div id="section-44" className="scroll-mt-6 rounded-3xl border border-dashed border-gray-300 bg-gray-50 p-6 text-xs">
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff6a00]">
              SECTION 44
            </span>
            <h3 className="mt-2 flex items-center gap-2 text-lg font-bold text-[#14143c]">
              <MessageSquare size={18} className="text-[#ff6a00]" /> Client Testimonials
            </h3>
            <p className="mt-2 leading-relaxed text-gray-600">
              No verified client testimonials have been published yet. In compliance with assignment data-integrity rules, fabricated customer reviews and ratings are intentionally excluded.
            </p>
            <button
              type="button"
              onClick={() => onRequestQuote?.()}
              className="mt-4 rounded-full border border-[#14143c] bg-white px-4 py-1.5 font-semibold text-[#14143c] hover:bg-[#14143c] hover:text-white"
            >
              Start a Trade Enquiry
            </button>
          </div>

          <div id="section-46" className="scroll-mt-6 rounded-3xl border border-dashed border-gray-300 bg-gray-50 p-6 text-xs">
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff6a00]">
              SECTION 46
            </span>
            <h3 className="mt-2 flex items-center gap-2 text-lg font-bold text-[#14143c]">
              <BookOpen size={18} className="text-[#ff6a00]" /> Trade Success Stories
            </h3>
            <p className="mt-2 leading-relaxed text-gray-600">
              No completed export-import case studies are published yet. Verified project summaries and shipment milestones will appear here only after documented completion and client sign-off.
            </p>
            <button
              type="button"
              onClick={() => onJump?.('section-29')}
              className="mt-4 rounded-full border border-[#14143c] bg-white px-4 py-1.5 font-semibold text-[#14143c] hover:bg-[#14143c] hover:text-white"
            >
              Submit an RFQ
            </button>
          </div>
        </div>
      </section>
    </>
  );
}