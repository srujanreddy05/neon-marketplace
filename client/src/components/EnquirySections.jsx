import { useEffect, useState } from 'react';
import {
  Search,
  AlertCircle,
  ExternalLink,
  Clock,
  FileText,
  Package,
  Compass,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import EnquiryForm from './EnquiryForm';
import { API_BASE, api } from '../lib/api';

const STATUS_STEPS = ['submitted', 'reviewing', 'quoted', 'accepted'];

export default function EnquirySections({
  categories,
  products,
  myEnquiries,
  trackTarget,
  onSubmitted,
  onJumpToTrack,
}) {
  const [refInput, setRefInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [tracked, setTracked] = useState(null);

  const runLookup = async (ref, email) => {
    setTrackError('');
    setTracked(null);
    if (!ref.trim() || !email.trim()) {
      return setTrackError('Enter both your reference code and email address.');
    }
    setTracking(true);
    try {
      const result = await api.trackEnquiry(ref, email);
      setTracked(result);
    } catch (err) {
      setTrackError(err.message || 'Could not locate that enquiry.');
    } finally {
      setTracking(false);
    }
  };

  useEffect(() => {
    if (!trackTarget?.ref || !trackTarget?.email) return;
    setRefInput(trackTarget.ref);
    setEmailInput(trackTarget.email);
    runLookup(trackTarget.ref, trackTarget.email);
  }, [trackTarget]);

  const activeStepIdx = tracked
    ? Math.max(0, STATUS_STEPS.indexOf(tracked.status))
    : -1;
  const isGeneralEnquiry = tracked?.type === 'contact';

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="29"
          anchorId="get-quote"
          title="Request for Quotation (RFQ)"
          subtitle="Submit product specs, quantity, destination country, preferred Incoterms 2020 delivery terms, and optional supporting documents."
          badge="Saves to MongoDB"
        />
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <EnquiryForm
            type="rfq"
            categories={categories}
            products={products}
            onSubmitted={onSubmitted}
            onTrackClick={onJumpToTrack}
          />
        </div>
      </section>

      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 md:px-10 lg:grid-cols-2">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <SectionHeader
              number="30"
              title="Bulk Purchase Enquiries"
              subtitle="Specify bulk volume, custom export packing, destination port, and purchase timeline."
              action={<Package size={20} className="text-[#ff6a00]" />}
            />
            <EnquiryForm
              type="bulk"
              compact
              categories={categories}
              products={products}
              onSubmitted={onSubmitted}
              onTrackClick={onJumpToTrack}
            />
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <SectionHeader
              number="31"
              title="Product Sourcing Requests"
              subtitle="Describe what you need, your preferred sourcing country, delivery target, and upload specs."
              action={<Compass size={20} className="text-[#ff6a00]" />}
            />
            <EnquiryForm
              type="sourcing"
              compact
              categories={categories}
              products={products}
              onSubmitted={onSubmitted}
              onTrackClick={onJumpToTrack}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="54"
          title="Product Enquiry Tracking"
          subtitle="Monitor submitted RFQ, bulk, and sourcing enquiries using your reference code and business email."
          badge="Live Status Lookup"
        />

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLookup(refInput, emailInput);
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <input
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="Reference Code (e.g. NEON-RFQ-12AB34CD)"
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-xs outline-none focus:border-[#ff6a00]"
            />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Email used when submitting"
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-xs outline-none focus:border-[#ff6a00]"
            />
            <button
              type="submit"
              disabled={tracking}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14143c] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1f1f58] disabled:opacity-60"
            >
              <Search size={14} /> {tracking ? 'Checking...' : 'Track Enquiry'}
            </button>
          </form>

          {myEnquiries.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                <Clock size={12} /> Recent Submissions in This Browser
              </p>
              <div className="flex flex-wrap gap-2">
                {myEnquiries.map((item) => (
                  <button
                    key={item.referenceCode}
                    type="button"
                    onClick={() => {
                      setRefInput(item.referenceCode);
                      setEmailInput(item.email);
                      runLookup(item.referenceCode, item.email);
                    }}
                    className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-medium text-[#14143c] hover:bg-orange-100"
                  >
                    <span className="font-mono font-bold text-[#ff6a00]">{item.referenceCode}</span>{' '}
                    • {item.productName || item.type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trackError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              <AlertCircle size={15} /> {trackError}
            </div>
          )}

          {tracked && (
            <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                <div>
                  <span className="font-mono text-sm font-bold text-[#14143c]">
                    {tracked.referenceCode}
                  </span>
                  <span className="ml-2 rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff6a00]">
                    {isGeneralEnquiry ? 'General enquiry' : tracked.type}
                  </span>
                </div>
                <span className="rounded-full bg-[#14143c] px-3 py-1 text-[11px] font-semibold capitalize text-white">
                  Status: {tracked.status}
                </span>
              </div>

              {tracked.status !== 'closed' && (
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STATUS_STEPS.map((step, idx) => (
                    <div
                      key={step}
                      className={`rounded-xl border px-3 py-2 text-center font-semibold capitalize ${
                        idx <= activeStepIdx
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-gray-200 bg-white text-gray-400'
                      }`}
                    >
                      {idx + 1}. {step}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <span className="block text-[10px] uppercase text-gray-400">
                    {isGeneralEnquiry ? 'Enquiry type' : 'Product / Subject'}
                  </span>
                  <span className="font-semibold text-[#14143c]">
                    {tracked.productName || (isGeneralEnquiry ? 'General enquiry' : '—')}
                  </span>
                </div>
                {!isGeneralEnquiry && (
                  <>
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">Quantity</span>
                      <span className="font-semibold text-[#14143c]">
                        {tracked.quantity ? `${tracked.quantity} ${tracked.unit || ''}` : 'Not specified'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">Destination / Incoterm</span>
                      <span className="font-semibold text-[#14143c]">
                        {tracked.destinationCountry || '—'} {tracked.incoterm ? `(${tracked.incoterm})` : ''}
                      </span>
                    </div>
                  </>
                )}
                <div>
                  <span className="block text-[10px] uppercase text-gray-400">Submitted</span>
                  <span className="font-medium text-gray-700">
                    {new Date(tracked.createdAt).toLocaleString()}
                  </span>
                </div>
                {!isGeneralEnquiry && (
                  <>
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">Supplier</span>
                      <span className="font-medium text-gray-700">
                        {tracked.supplier?.companyName || 'NEON Sourcing Desk'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">Quotation Status</span>
                      <span className="font-medium text-gray-700">
                        {tracked.quote?.unitPrice
                          ? `${tracked.quote.currency || 'USD'} ${tracked.quote.unitPrice} / unit (confirmed quote)`
                          : 'Awaiting supplier quotation'}
                      </span>
                    </div>
                  </>
                )}
                {isGeneralEnquiry && tracked.message && (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <span className="block text-[10px] uppercase text-gray-400">Message</span>
                    <span className="whitespace-pre-wrap font-medium text-gray-700">{tracked.message}</span>
                  </div>
                )}
              </div>

              {tracked.attachmentUrl && (
                <a
                  href={`${API_BASE}${tracked.attachmentUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-semibold text-[#ff6a00] hover:underline"
                >
                  <FileText size={13} /> Open uploaded document <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}