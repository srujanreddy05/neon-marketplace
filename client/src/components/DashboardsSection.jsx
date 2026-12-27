import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  PackagePlus,
  UserPlus,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  Heart,
  ArrowLeftRight,
  FileText,
  RefreshCw,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import { INCOTERMS_2020, api, formatIndicativePrice } from '../lib/api';

const STATUS_BADGE = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export default function DashboardsSection({
  user,
  categories,
  products,
  localWishlist,
  localEnquiries,
  onOpenAuth,
  onRefreshPublicCatalog,
  onToast,
}) {
  const [buyerData, setBuyerData] = useState(null);
  const [supplierData, setSupplierData] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [loadingDash, setLoadingDash] = useState(false);

  // Section 59 form state
  const [newProd, setNewProd] = useState({
    name: '',
    category: '',
    subcategory: '',
    origin: 'India',
    tradeType: 'export',
    hsCode: '',
    moq: '100',
    unit: 'pieces',
    priceMin: '10',
    priceMax: '15',
    availabilityStatus: 'made-to-order',
    leadTimeDays: '15–25 days',
    packagingType: '',
    material: '',
    grade: '',
    incoterms: 'FOB',
    shortDescription: '',
  });
  const [listingError, setListingError] = useState('');
  const [submittingListing, setSubmittingListing] = useState(false);

  // Inline quote inputs per enquiry ID
  const [quoteDrafts, setQuoteDrafts] = useState({});

  const loadDashboards = useCallback(async () => {
    if (!user) {
      setBuyerData(null);
      setSupplierData(null);
      setAdminData(null);
      return;
    }
    setLoadingDash(true);
    try {
      const b = await api.getBuyerDashboard();
      setBuyerData(b);

      if (user.role === 'supplier' || user.role === 'admin') {
        const s = await api.getSupplierDashboard();
        setSupplierData(s);
      }
      if (user.role === 'admin') {
        const a = await api.getAdminDashboard();
        setAdminData(a);
      }
    } catch (err) {
      onToast?.(err.message || 'Could not load dashboard data.');
    } finally {
      setLoadingDash(false);
    }
  }, [user, onToast]);

  useEffect(() => {
    loadDashboards();
  }, [loadDashboards]);

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setListingError('');
    setSubmittingListing(true);
    try {
      await api.createSupplierProduct({
        ...newProd,
        category: newProd.category || categories[0]?._id,
        moq: Number(newProd.moq),
        priceMin: Number(newProd.priceMin),
        priceMax: Number(newProd.priceMax),
      });
      onToast?.('Product submitted for admin approval (status: pending).');
      setNewProd((prev) => ({
        ...prev,
        name: '',
        subcategory: '',
        hsCode: '',
        shortDescription: '',
        packagingType: '',
        material: '',
        grade: '',
      }));
      await loadDashboards();
    } catch (err) {
      setListingError(err.message || 'Could not submit product.');
    } finally {
      setSubmittingListing(false);
    }
  };

  const handleInventoryUpdate = async (product, nextStatus) => {
    try {
      await api.updateSupplierProduct(product._id, { availabilityStatus: nextStatus });
      onToast?.(`Updated availability to ${nextStatus}`);
      await loadDashboards();
      onRefreshPublicCatalog?.();
    } catch (err) {
      onToast?.(err.message || 'Update failed.');
    }
  };

  const handleSendQuote = async (enquiry) => {
    const draft = quoteDrafts[enquiry._id] || {};
    try {
      await api.sendSupplierQuote(enquiry._id, {
        status: 'quoted',
        unitPrice: Number(draft.unitPrice),
        currency: draft.currency || 'USD',
        notes: draft.notes || '',
      });
      onToast?.(`Confirmed quote sent for ${enquiry.referenceCode}`);
      await loadDashboards();
    } catch (err) {
      onToast?.(err.message || 'Could not send quote.');
    }
  };

  const handleAdminSupplier = async (id, status) => {
    try {
      await api.updateSupplierVerification(id, status);
      onToast?.(`Supplier marked ${status}`);
      await loadDashboards();
      onRefreshPublicCatalog?.();
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handleAdminProduct = async (id, status) => {
    try {
      await api.updateProductApproval(id, status);
      onToast?.(`Product marked ${status}`);
      await loadDashboards();
      onRefreshPublicCatalog?.();
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const localSavedCount = localWishlist.length;
  const localCompareHistory = (() => {
    try {
      return JSON.parse(localStorage.getItem('neon_compare_history') || '[]');
    } catch {
      return [];
    }
  })();

  return (
    <>
      {/* Sections 57 & 58: Become a Buyer / Supplier onboarding cards */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div id="section-57" className="scroll-mt-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6a00]">
                SECTION 57
              </span>
              <h3 className="mt-2 flex items-center gap-2 text-xl font-bold text-[#14143c]">
                <UserPlus size={20} className="text-[#ff6a00]" /> Become a Buyer
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                Create a buyer account to sync your wishlist, keep comparison history across sessions, submit RFQs, and review confirmed quotations inside your Buyer Dashboard.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth?.('buyer')}
                className="mt-5 rounded-full bg-[#14143c] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1f1f58]"
              >
                {user ? `Signed in as ${user.email}` : 'Register as Buyer'}
              </button>
            </div>

            <div id="section-58" className="scroll-mt-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6a00]">
                SECTION 58
              </span>
              <h3 className="mt-2 flex items-center gap-2 text-xl font-bold text-[#14143c]">
                <Building2 size={20} className="text-[#ff6a00]" /> Become a Supplier
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                Register your manufacturing or trading company. New suppliers begin as <strong>pending verification</strong> and appear publicly only after approval.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth?.('supplier')}
                className="mt-5 rounded-full bg-[#ff6a00] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e85d00]"
              >
                Register as Supplier
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 55: Buyer Dashboard Integration */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="55"
          title="Buyer Dashboard Integration"
          subtitle="Manage saved products, submitted enquiries, received confirmed quotations, status updates, and comparison history."
          badge={user ? `Signed in: ${user.role}` : 'Preview / Sign in to sync'}
          action={
            user ? (
              <button
                type="button"
                onClick={loadDashboards}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold hover:border-[#ff6a00]"
              >
                <RefreshCw size={13} className={loadingDash ? 'animate-spin' : ''} /> Refresh
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth?.('login')}
                className="rounded-full bg-[#14143c] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1f1f58]"
              >
                Sign In to Sync Account
              </button>
            )
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Saved Products */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#14143c]">
              <Heart size={15} className="text-[#ff6a00]" /> Saved Products
            </h4>
            {user && buyerData ? (
              buyerData.wishlist.length === 0 ? (
                <p className="text-xs text-gray-500">No account-synced wishlist items yet. Click the heart icon on any card while signed in.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {buyerData.wishlist.map((p) => (
                    <li key={p._id} className="rounded-xl bg-gray-50 p-2.5">
                      <p className="font-semibold text-[#14143c]">{p.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {p.origin} • {formatIndicativePrice(p.indicativePrice)} (indicative)
                      </p>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="text-xs text-gray-500">
                {localSavedCount} item(s) currently saved in this browser. Sign in to sync your wishlist to MongoDB.
              </p>
            )}
          </div>

          {/* Submitted Enquiries & Quotations */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#14143c]">
              <FileText size={15} className="text-[#ff6a00]" /> Enquiries &amp; Quotations
            </h4>
            {user && buyerData ? (
              buyerData.enquiries.length === 0 ? (
                <p className="text-xs text-gray-500">No enquiries linked to {user.email} yet.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {buyerData.enquiries.slice(0, 6).map((enq) => (
                    <li key={enq._id} className="rounded-xl bg-gray-50 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#ff6a00]">
                          {enq.referenceCode}
                        </span>
                        <span className="rounded-full bg-[#14143c] px-2 py-0.5 text-[10px] capitalize text-white">
                          {enq.status}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[#14143c]">{enq.productName || enq.type}</p>
                      <p className="text-[11px] text-gray-600">
                        {enq.quote?.isConfirmed && enq.quote?.unitPrice
                          ? `Confirmed quote: ${enq.quote.currency || 'USD'} ${enq.quote.unitPrice}/unit`
                          : 'Awaiting confirmed supplier quotation'}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="text-xs text-gray-500">
                {localEnquiries.length} submission(s) tracked locally. Sign in to view linked enquiries and confirmed quotes from suppliers.
              </p>
            )}
          </div>

          {/* Comparison History */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#14143c]">
              <ArrowLeftRight size={15} className="text-[#ff6a00]" /> Comparison History
            </h4>
            {user && buyerData && buyerData.comparisonHistory.length > 0 ? (
              <ul className="space-y-2 text-xs">
                {buyerData.comparisonHistory.slice(0, 5).map((entry, idx) => (
                  <li key={idx} className="rounded-xl bg-gray-50 p-2.5">
                    <p className="font-semibold text-[#14143c]">
                      {(entry.products || []).map((p) => p.name).join(' vs ')}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {new Date(entry.comparedAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            ) : localCompareHistory.length > 0 ? (
              <ul className="space-y-2 text-xs">
                {localCompareHistory.slice(0, 4).map((item) => (
                  <li key={item.key} className="rounded-xl bg-gray-50 p-2.5">
                    <p className="font-semibold text-[#14143c]">
                      {(item.productIds || [])
                        .map((id) => products.find((p) => p._id === id)?.name || 'Listing')
                        .join(' vs ')}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Saved locally • {new Date(item.comparedAt).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-500">
                Compare 2 or more listings in Section 20 to build your comparison history.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 56: Supplier Dashboard Integration */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="56"
            title="Supplier Dashboard Integration"
            subtitle="Manage product listings, update inventory availability, review buyer enquiries, and issue confirmed quotations."
            badge={
              supplierData?.supplier
                ? `Verification: ${supplierData.supplier.verificationStatus}`
                : 'Supplier / Admin Only'
            }
          />

          {!user || !['supplier', 'admin'].includes(user.role) ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-xs">
              <Building2 size={28} className="mx-auto text-[#ff6a00]" />
              <p className="mt-2 text-sm font-bold text-[#14143c]">
                Sign in with a Supplier account to manage inventory and quotations.
              </p>
              <p className="mt-1 text-gray-500">
                Use &ldquo;Become a Supplier&rdquo; above to onboard a new company profile.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('supplier')}
                  className="rounded-full bg-[#ff6a00] px-5 py-2 font-semibold text-white hover:bg-[#e85d00]"
                >
                  Register Supplier
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('login')}
                  className="rounded-full border border-[#14143c] px-5 py-2 font-semibold text-[#14143c]"
                >
                  Sign In
                </button>
              </div>
            </div>
          ) : !supplierData?.supplier ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-xs text-amber-900">
              Your account ({user.role}) does not have a linked supplier company profile. Register a dedicated supplier account in Section 58 to test supplier listing management.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Supplier Listings & Inventory */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#14143c]">
                    {supplierData.supplier.companyName} — Listings ({supplierData.products.length})
                  </h4>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      STATUS_BADGE[supplierData.supplier.verificationStatus]
                    }`}
                  >
                    {supplierData.supplier.verificationStatus}
                  </span>
                </div>
                {supplierData.products.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No listings yet — submit your first product in Section 59 below.
                  </p>
                ) : (
                  <div className="space-y-3 text-xs">
                    {supplierData.products.map((p) => (
                      <div key={p._id} className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#14143c]">{p.name}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_BADGE[p.status]}`}>
                            {p.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-gray-500">
                          MOQ: {p.moq} {p.unit} • {formatIndicativePrice(p.indicativePrice)} (indicative)
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-[11px] text-gray-500">Stock:</span>
                          {['in-stock', 'made-to-order', 'out-of-stock'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleInventoryUpdate(p, st)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                                p.availability?.status === st
                                  ? 'bg-[#14143c] text-white'
                                  : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:ring-[#ff6a00]'
                              }`}
                            >
                              {st.replaceAll('-', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Buyer Enquiries & Quotation Management */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h4 className="mb-3 text-sm font-bold text-[#14143c]">
                  Buyer Enquiries &amp; Quotation Management ({supplierData.enquiries.length})
                </h4>
                {supplierData.enquiries.length === 0 ? (
                  <p className="text-xs text-gray-500">No incoming enquiries for your supplier profile yet.</p>
                ) : (
                  <div className="space-y-3 text-xs">
                    {supplierData.enquiries.map((enq) => {
                      const draft = quoteDrafts[enq._id] || {};
                      return (
                        <div key={enq._id} className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[#ff6a00]">{enq.referenceCode}</span>
                            <span className="rounded-full bg-[#14143c] px-2 py-0.5 text-[10px] capitalize text-white">
                              {enq.status}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-[#14143c]">
                            {enq.productName} ({enq.quantity || 'TBD'} {enq.unit || ''})
                          </p>
                          <p className="text-[11px] text-gray-500">
                            From: {enq.contactName} ({enq.contactEmail})
                          </p>
                          <div className="mt-2 grid grid-cols-3 gap-2">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              placeholder="Unit price"
                              value={draft.unitPrice || ''}
                              onChange={(e) =>
                                setQuoteDrafts((prev) => ({
                                  ...prev,
                                  [enq._id]: { ...draft, unitPrice: e.target.value },
                                }))
                              }
                              className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px]"
                            />
                            <input
                              placeholder="Notes"
                              value={draft.notes || ''}
                              onChange={(e) =>
                                setQuoteDrafts((prev) => ({
                                  ...prev,
                                  [enq._id]: { ...draft, notes: e.target.value },
                                }))
                              }
                              className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendQuote(enq)}
                              className="rounded-lg bg-[#ff6a00] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#e85d00]"
                            >
                              Send Quote
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 59: Sell Your Products on NEON */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="59"
          title="Sell Your Products on NEON"
          subtitle="Eligible suppliers can submit new export-import listings. Every new submission starts as pending until approved."
          action={<PackagePlus size={20} className="text-[#ff6a00]" />}
        />

        {!user || !['supplier', 'admin'].includes(user.role) || !supplierData?.supplier ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-xs">
            <p className="text-sm font-bold text-[#14143c]">
              Ready to list your products on NEON?
            </p>
            <p className="mt-1 text-gray-500">
              Register or sign in with a supplier account to submit products into the approval queue.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth?.('supplier')}
              className="mt-4 rounded-full bg-[#ff6a00] px-5 py-2 font-semibold text-white hover:bg-[#e85d00]"
            >
              Become a Supplier (Section 58)
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitProduct}
            className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm space-y-3 text-xs"
          >
            {listingError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-red-700">{listingError}</p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                required
                placeholder="Product Name *"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <select
                value={newProd.category || categories[0]?._id || ''}
                onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              <input
                placeholder="Subcategory"
                value={newProd.subcategory}
                onChange={(e) => setNewProd({ ...newProd, subcategory: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                required
                placeholder="Origin Country *"
                value={newProd.origin}
                onChange={(e) => setNewProd({ ...newProd, origin: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                required
                type="number"
                min="1"
                placeholder="MOQ *"
                value={newProd.moq}
                onChange={(e) => setNewProd({ ...newProd, moq: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                required
                placeholder="Unit (e.g. pieces, tonnes)"
                value={newProd.unit}
                onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="Indicative Min USD"
                value={newProd.priceMin}
                onChange={(e) => setNewProd({ ...newProd, priceMin: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="Indicative Max USD"
                value={newProd.priceMax}
                onChange={(e) => setNewProd({ ...newProd, priceMax: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <input
                placeholder="HS Code (optional)"
                value={newProd.hsCode}
                onChange={(e) => setNewProd({ ...newProd, hsCode: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
              <select
                value={newProd.tradeType}
                onChange={(e) => setNewProd({ ...newProd, tradeType: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              >
                <option value="export">Export</option>
                <option value="import">Import</option>
                <option value="both">Export &amp; Import</option>
              </select>
              <select
                value={newProd.incoterms}
                onChange={(e) => setNewProd({ ...newProd, incoterms: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              >
                {INCOTERMS_2020.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                placeholder="Packaging Type"
                value={newProd.packagingType}
                onChange={(e) => setNewProd({ ...newProd, packagingType: e.target.value })}
                className="rounded-xl border border-gray-200 px-3 py-2"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short product description, material grade, and technical overview..."
              value={newProd.shortDescription}
              onChange={(e) => setNewProd({ ...newProd, shortDescription: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-[11px] text-amber-700">
                <Clock size={13} /> Saved as <strong>pending</strong> — hidden from public catalog until approved.
              </span>
              <button
                type="submit"
                disabled={submittingListing}
                className="rounded-full bg-[#ff6a00] px-6 py-2 font-semibold text-white hover:bg-[#e85d00] disabled:opacity-60"
              >
                {submittingListing ? 'Submitting...' : 'Submit Product for Approval'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Role-Based Admin Approval Queue (visible only to admin role) */}
      {user?.role === 'admin' && adminData && (
        <section className="bg-[#14143c] py-12 text-white">
          <div className="mx-auto max-w-7xl px-4 md:px-10">
            <div className="mb-6 flex items-center gap-2">
              <ShieldCheck size={22} className="text-[#ff9500]" />
              <h3 className="text-xl font-bold">Admin Verification &amp; Approval Queue</h3>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-5 text-xs">
                <h4 className="mb-3 font-bold">Suppliers ({adminData.suppliers.length})</h4>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {adminData.suppliers.map((s) => (
                    <div key={s._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/10 p-3">
                      <div>
                        <p className="font-semibold">{s.companyName}</p>
                        <p className="text-[11px] text-gray-300">{s.country} • {s.verificationStatus}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdminSupplier(s._id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold hover:bg-emerald-500"
                        >
                          <CheckCircle2 size={12} /> Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminSupplier(s._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[10px] font-semibold hover:bg-red-500"
                        >
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white/10 p-5 text-xs">
                <h4 className="mb-3 font-bold">Products ({adminData.products.length})</h4>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {adminData.products.map((p) => (
                    <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/10 p-3">
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-[11px] text-gray-300">{p.supplier?.companyName} • {p.status}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdminProduct(p._id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold hover:bg-emerald-500"
                        >
                          <CheckCircle2 size={12} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminProduct(p._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[10px] font-semibold hover:bg-red-500"
                        >
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}