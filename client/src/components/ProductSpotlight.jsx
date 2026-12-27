import {
  ShieldCheck,
  MapPin,
  Package,
  AlertTriangle,
  Clock,
  Heart,
  MessageSquare,
  ArrowLeftRight,
  FileCheck2,
  Layers,
  Boxes,
} from 'lucide-react';
import { formatIndicativePrice } from '../lib/api';

const STOCK_PILL = {
  'in-stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'made-to-order': 'bg-amber-50 text-amber-700 border-amber-200',
  'out-of-stock': 'bg-gray-100 text-gray-600 border-gray-200',
};

export default function ProductSpotlight({
  products,
  product,
  onSelectProduct,
  isSaved,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onRequestQuote,
}) {
  if (!product) return null;
  const availStatus = product.availability?.status || 'made-to-order';
  const certs = product.certifications || [];

  return (
    <section className="bg-gray-50/70 py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-10">
        {/* Top switcher */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-[#ff6a00]">
              SECTIONS 21–26 • TECHNICAL &amp; TRADE BREAKDOWN
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#14143c]">
              Selected Product Preview &amp; Compliance
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Switch listings below or click &ldquo;View Details&rdquo; on any card to inspect full specifications, packaging, MOQ, and availability.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <label className="mb-1 block text-[11px] font-medium text-gray-500">
              Preview Listing
            </label>
            <select
              value={product._id}
              onChange={(e) => {
                const next = products.find((p) => p._id === e.target.value);
                if (next) onSelectProduct(next);
              }}
              className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#14143c] outline-none focus:border-[#ff6a00]"
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.origin})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section 21: Product Details Preview */}
        <div id="section-21" className="scroll-mt-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
              <Package size={44} className="text-[#ff6a00]" strokeWidth={1.5} />
              <p className="mt-3 text-xs font-bold text-[#14143c]">Demo Visual Preview</p>
              <p className="mt-1 text-[11px] text-gray-500">
                Real product photography &amp; gallery uploads attach here via Cloudinary.
              </p>
              <span className="mt-3 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-gray-600 ring-1 ring-gray-200">
                HS Code: {product.hsCode || 'TBD'}
              </span>
            </div>

            <div className="lg:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6a00]">
                    SECTION 21 • PREVIEW
                  </span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
                    {product.category?.name}
                  </span>
                  {product.isDemo && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                      Demo Data
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-bold text-[#14143c]">{product.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{product.description}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} className="text-[#ff6a00]" /> Origin: <strong>{product.origin}</strong>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <ShieldCheck size={14} /> Supplier: <strong>{product.supplier?.companyName}</strong>
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                <div>
                  <span className="block text-[10px] uppercase tracking-wide text-gray-400">
                    Indicative Price (unconfirmed quote)
                  </span>
                  <span className="text-xl font-bold text-[#14143c]">
                    {formatIndicativePrice(product.indicativePrice)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product._id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      isSaved
                        ? 'border-orange-500 bg-orange-50 text-[#ff6a00]'
                        : 'border-gray-300 text-[#14143c] hover:border-orange-300'
                    }`}
                  >
                    <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(product._id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      isCompared
                        ? 'border-[#14143c] bg-[#14143c] text-white'
                        : 'border-gray-300 text-[#14143c] hover:border-[#14143c]'
                    }`}
                  >
                    <ArrowLeftRight size={14} /> {isCompared ? 'Compared' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestQuote(product)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6a00] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e85d00]"
                  >
                    <MessageSquare size={14} /> Request Quotation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sections 22–26 Grid */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Section 22: Specifications */}
          <div id="section-22" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="mb-3 flex items-center gap-2">
              <Layers size={16} className="text-[#ff6a00]" />
              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#ff6a00]">SECTION 22</span>
              <h4 className="text-sm font-bold text-[#14143c]">Product Specifications</h4>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
              {[
                ['Dimensions', product.specs?.dimensions],
                ['Weight', product.specs?.weight],
                ['Material', product.specs?.material],
                ['Grade', product.specs?.grade],
                ['Capacity', product.specs?.capacity],
                ['Model Number', product.specs?.modelNumber],
                ['Packaging Type', product.packaging?.type],
                ['Technical Standard', product.specs?.standard],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between gap-2 border-b border-gray-100 py-1.5">
                  <span className="text-gray-500">{label}</span>
                  <span className="text-right font-semibold text-[#14143c]">{val || 'Not specified'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 23: Certifications & Compliance */}
          <div id="section-23" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <FileCheck2 size={16} className="text-[#ff6a00]" />
              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#ff6a00]">SECTION 23</span>
              <h4 className="text-sm font-bold text-[#14143c]">Certifications &amp; Compliance</h4>
            </div>
            {certs.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <p className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle size={14} /> No verified certificates uploaded
                </p>
                <p className="mt-1 leading-relaxed text-amber-800">
                  Demo listings intentionally omit fabricated certificates or test reports. Always request genuine compliance documents and destination-country permits via RFQ.
                </p>
              </div>
            ) : (
              <ul className="space-y-2 text-xs">
                {certs.map((c) => (
                  <li key={c.name} className="rounded-lg bg-emerald-50 p-2 text-emerald-900">
                    <strong>{c.name}</strong> — {c.issuer}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Section 24: MOQ */}
          <div id="section-24" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Boxes size={16} className="text-[#ff6a00]" />
              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#ff6a00]">SECTION 24</span>
              <h4 className="text-sm font-bold text-[#14143c]">Minimum Order Quantity</h4>
            </div>
            <p className="text-2xl font-bold text-[#ff6a00]">
              {product.moq} <span className="text-sm font-semibold text-[#14143c]">{product.unit}</span>
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-gray-600">
              <li>Bulk purchase available: <strong>{product.bulkAvailable ? 'Yes' : 'Confirm via RFQ'}</strong></li>
              <li>Custom quantity enquiry: <strong>{product.customQuantityAllowed ? 'Supported' : 'Fixed MOQ only'}</strong></li>
              <li>Incoterms: <strong>{(product.incoterms || []).join(', ') || 'On enquiry'}</strong></li>
            </ul>
          </div>

          {/* Section 25: Packaging & Customization */}
          <div id="section-25" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Package size={16} className="text-[#ff6a00]" />
              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#ff6a00]">SECTION 25</span>
              <h4 className="text-sm font-bold text-[#14143c]">Packaging &amp; Customization</h4>
            </div>
            <div className="space-y-1.5 text-xs text-gray-600">
              <p>Type: <strong className="text-[#14143c]">{product.packaging?.type || 'Standard export packing'}</strong></p>
              <p>Bulk pack: <strong className="text-[#14143c]">{product.packaging?.bulkPackaging || 'On request'}</strong></p>
              <p>Dimensions / Weight: <strong className="text-[#14143c]">{product.packaging?.dimensions || '—'} / {product.packaging?.weight || '—'}</strong></p>
              <p>Custom packaging: <strong className="text-[#14143c]">{product.packaging?.customizable ? 'Available' : 'Standard only'}</strong></p>
              <p>Private labeling: <strong className="text-[#14143c]">{product.packaging?.privateLabel ? 'Supported' : 'Not listed'}</strong></p>
            </div>
          </div>

          {/* Section 26: Availability */}
          <div id="section-26" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Clock size={16} className="text-[#ff6a00]" />
              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#ff6a00]">SECTION 26</span>
              <h4 className="text-sm font-bold text-[#14143c]">Product Availability</h4>
            </div>
            <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold capitalize ${STOCK_PILL[availStatus]}`}>
              {availStatus.replaceAll('-', ' ')}
            </span>
            <div className="mt-3 space-y-1.5 text-xs text-gray-600">
              <p>Estimated lead time: <strong className="text-[#14143c]">{product.availability?.leadTimeDays || 'Confirm via RFQ'}</strong></p>
              <p>Dispatch note: <strong className="text-[#14143c]">{product.availability?.dispatchNote || 'Subject to supplier confirmation'}</strong></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}