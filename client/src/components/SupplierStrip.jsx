import { ShieldCheck, MapPin, Globe, MessageSquare } from 'lucide-react';
import SectionHeader from './SectionHeader';

export default function SupplierStrip({ suppliers, onFilterBySupplier, onEnquireSupplier }) {
  return (
    <section className="bg-gray-50/70 py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-10">
        <SectionHeader
          number="09"
          anchorId="verified-manufacturers"
          title="Verified Manufacturers & Suppliers"
          subtitle="Only suppliers marked verified are displayed. Profiles below are labelled demo suppliers seeded for evaluation."
          badge={`${suppliers.length} Verified (Demo)`}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((sup) => (
            <article
              key={sup._id}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck size={12} /> Verified Demo Profile
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[#14143c]">
                    {sup.companyName}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={12} className="text-[#ff6a00]" />
                    {sup.city ? `${sup.city}, ` : ''}{sup.country}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-gray-600">
                {sup.description}
              </p>

              <div className="mt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                  Capabilities
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(sup.capabilities || []).map((cap) => (
                    <span
                      key={cap}
                      className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-[#ff6a00]"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                <Globe size={13} className="shrink-0 text-gray-400" />
                <span className="truncate">
                  Export markets: {(sup.exportMarkets || []).join(', ')}
                </span>
              </div>

              <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => onFilterBySupplier(sup)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#14143c] hover:border-[#14143c] hover:bg-gray-50"
                >
                  View Portfolio
                </button>
                <button
                  type="button"
                  onClick={() => onEnquireSupplier(sup)}
                  className="flex items-center justify-center gap-1 rounded-lg bg-[#14143c] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1f1f58]"
                >
                  <MessageSquare size={12} /> Enquire
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}