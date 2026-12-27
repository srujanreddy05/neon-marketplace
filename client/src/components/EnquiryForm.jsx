import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Paperclip,
  Send,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { API_BASE, INCOTERMS_2020, api } from '../lib/api';

const TYPE_LABELS = {
  rfq: 'Submit Quotation Request',
  bulk: 'Submit Bulk Enquiry',
  sourcing: 'Submit Sourcing Request',
  partner: 'Submit Partnership Enquiry',
  assistance: 'Request Sourcing Assistance',
  contact: 'Send Trade Message',
};

const TRADE_TYPES = new Set(['rfq', 'bulk', 'sourcing']);

export default function EnquiryForm({
  type = 'rfq',
  categories = [],
  products = [],
  initial = {},
  onSubmitted,
  onTrackClick,
  compact = false,
}) {
  const isTrade = TRADE_TYPES.has(type);

  const [form, setForm] = useState({
    productId: initial.productId || '',
    supplierId: initial.supplierId || '',
    productIds: (initial.productIds || []).join(','),
    productName: initial.productName || '',
    categoryName: initial.categoryName || '',
    quantity: initial.quantity || '',
    unit: initial.unit || 'units',
    sourceCountry: initial.sourceCountry || '',
    destinationCountry: initial.destinationCountry || 'India',
    incoterm: initial.incoterm || 'FOB',
    timeline: initial.timeline || '',
    packagingRequirements: initial.packagingRequirements || '',
    message: initial.message || '',
    contactName: '',
    contactEmail: '',
    companyName: '',
    phone: '',
  });

  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleProductPick = (id) => {
    const p = products.find((item) => item._id === id);
    if (!p) {
      setForm((prev) => ({ ...prev, productId: '', supplierId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      productId: p._id,
      supplierId: p.supplier?._id || prev.supplierId,
      productName: p.name,
      categoryName: p.category?.name || '',
      unit: p.unit || prev.unit,
      quantity: prev.quantity || String(p.moq || ''),
      sourceCountry: prev.sourceCountry || p.origin || '',
    }));
  };

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (picked.size > 5 * 1024 * 1024) {
      setError('Attachment must be 5 MB or smaller.');
      return;
    }
    setError('');
    setFile(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isTrade && !form.productName.trim()) {
      return setError('Please enter a product name or description.');
    }
    if (isTrade && form.quantity !== '' && (Number.isNaN(Number(form.quantity)) || Number(form.quantity) <= 0)) {
      return setError('Quantity must be greater than zero.');
    }
    if (!form.contactName.trim() || !form.contactEmail.trim()) {
      return setError('Your name and email address are required.');
    }

    const fd = new FormData();
    fd.append('type', type);
    if (form.productId) fd.append('product', form.productId);
    if (form.supplierId) fd.append('supplier', form.supplierId);
    if (form.productIds) fd.append('productIds', form.productIds);
    fd.append('productName', form.productName.trim());
    fd.append('categoryName', form.categoryName.trim());
    if (form.quantity !== '') fd.append('quantity', form.quantity);
    fd.append('unit', form.unit.trim());
    fd.append('sourceCountry', form.sourceCountry.trim());
    fd.append('destinationCountry', form.destinationCountry.trim());
    fd.append('incoterm', isTrade ? form.incoterm : '');
    fd.append('timeline', form.timeline.trim());
    fd.append('packagingRequirements', form.packagingRequirements.trim());
    fd.append('message', form.message.trim());
    fd.append('contactName', form.contactName.trim());
    fd.append('contactEmail', form.contactEmail.trim());
    fd.append('companyName', form.companyName.trim());
    fd.append('phone', form.phone.trim());
    if (file) fd.append('attachment', file);

    setSubmitting(true);
    try {
      const saved = await api.submitEnquiry(fd);
      setReceipt(saved);
      onSubmitted?.(saved);
    } catch (err) {
      setError(err.message || 'Could not submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyRef = async () => {
    if (!receipt?.referenceCode) return;
    try {
      await navigator.clipboard.writeText(receipt.referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in some browsers
    }
  };

  if (receipt) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-xs text-emerald-950">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-emerald-900">Enquiry Saved to MongoDB</p>
            <p className="mt-1 text-emerald-800">
              Keep your reference code and email address to track status updates in Section 54.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2">
              <span className="font-mono text-sm font-bold text-[#14143c]">
                {receipt.referenceCode}
              </span>
              <button
                type="button"
                onClick={copyRef}
                className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[11px] font-semibold text-[#14143c] hover:bg-gray-200"
              >
                <Copy size={12} /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            {receipt.attachmentUrl && (
              <a
                href={`${API_BASE}${receipt.attachmentUrl}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-semibold text-[#ff6a00] hover:underline"
              >
                View uploaded document <ExternalLink size={12} />
              </a>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {onTrackClick && (
                <button
                  type="button"
                  onClick={() => onTrackClick(receipt.referenceCode, receipt.contactEmail)}
                  className="rounded-full bg-[#14143c] px-4 py-1.5 font-semibold text-white hover:bg-[#1f1f58]"
                >
                  Track Status (Section 54)
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setFile(null);
                }}
                className="rounded-full border border-emerald-300 bg-white px-4 py-1.5 font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                Submit Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-700">
          <AlertCircle size={15} className="shrink-0" /> {error}
        </div>
      )}

      {isTrade && (
        <div className={`grid grid-cols-1 gap-3 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {type !== 'sourcing' && products.length > 0 && (
            <div className={compact ? 'sm:col-span-2' : 'sm:col-span-2 lg:col-span-1'}>
              <label className="mb-1 block text-[11px] font-medium text-gray-600">
                Link Existing Demo Listing (optional)
              </label>
              <select
                value={form.productId}
                onChange={(e) => handleProductPick(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
              >
                <option value="">Custom / Manual Entry</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.origin})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              {type === 'sourcing' ? 'Product Description *' : 'Product Name *'}
            </label>
            <input
              value={form.productName}
              onChange={(e) => set('productName', e.target.value)}
              placeholder={type === 'sourcing' ? 'e.g. Custom stainless valve' : 'e.g. Aged 1121 Basmati Rice'}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">Category</label>
            <select
              value={form.categoryName}
              onChange={(e) => set('categoryName', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>{c.name}</option>
              ))}
              {form.categoryName && !categories.some((c) => c.name === form.categoryName) && (
                <option value={form.categoryName}>{form.categoryName}</option>
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">Quantity</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => set('quantity', e.target.value)}
                placeholder="100"
                className="w-1/2 rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
              />
              <input
                value={form.unit}
                onChange={(e) => set('unit', e.target.value)}
                placeholder="units / tonnes"
                className="w-1/2 rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
              />
            </div>
          </div>

          {type === 'sourcing' && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600">
                Preferred Sourcing Country
              </label>
              <input
                value={form.sourceCountry}
                onChange={(e) => set('sourceCountry', e.target.value)}
                placeholder="e.g. India, Germany, Vietnam"
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              {type === 'sourcing' ? 'Target Delivery Destination' : 'Destination Country'}
            </label>
            <input
              value={form.destinationCountry}
              onChange={(e) => set('destinationCountry', e.target.value)}
              placeholder="e.g. India, UAE, Germany"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Preferred Incoterm (2020)
            </label>
            <select
              value={form.incoterm}
              onChange={(e) => set('incoterm', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
            >
              {INCOTERMS_2020.map((term) => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
          </div>

          {type === 'bulk' && (
            <>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">
                  Packaging Requirements
                </label>
                <input
                  value={form.packagingRequirements}
                  onChange={(e) => set('packagingRequirements', e.target.value)}
                  placeholder="e.g. Palletized 25 kg export sacks"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">
                  Expected Purchase Timeline
                </label>
                <input
                  value={form.timeline}
                  onChange={(e) => set('timeline', e.target.value)}
                  placeholder="e.g. Within 45 days / Q1 2027"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
            </>
          )}
        </div>
      )}

      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-600">
          {type === 'sourcing' ? 'Required Specifications & Standards' : 'Additional Requirements / Message'}
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={form.message}
          onChange={(e) => set('message', e.target.value)}
          placeholder="Material grade, sizing, inspection needs, port of discharge, or target price notes..."
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-600">Full Name *</label>
          <input
            value={form.contactName}
            onChange={(e) => set('contactName', e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-600">Business Email *</label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => set('contactEmail', e.target.value)}
            placeholder="buyer@company.com"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-600">Company Name</label>
          <input
            value={form.companyName}
            onChange={(e) => set('companyName', e.target.value)}
            placeholder="Optional"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-600">Phone / WhatsApp</label>
          <input
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="Optional"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#ff6a00]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {isTrade ? (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 py-1.5 font-semibold text-[#14143c] hover:border-[#ff6a00] hover:text-[#ff6a00]">
              <Paperclip size={13} /> Upload Spec Document (max 5 MB)
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.csv,.xlsx,.txt"
                hidden
                onChange={handleFileChange}
              />
            </label>
            {file && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] text-[#ff6a00]">
                {file.name}
                <button type="button" onClick={() => setFile(null)} aria-label="Remove file">
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#ff6a00] px-6 py-2.5 font-semibold text-white transition hover:bg-[#e85d00] disabled:opacity-60"
        >
          <Send size={14} /> {submitting ? 'Submitting...' : TYPE_LABELS[type] || 'Submit Enquiry'}
        </button>
      </div>
    </form>
  );
}