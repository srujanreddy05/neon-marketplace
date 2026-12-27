import { ArrowLeftRight, Trash2, ShieldCheck, MessageSquare, Plus } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { formatIndicativePrice } from '../lib/api';

const ROWS = [
  ['Category', (p) => p.category?.name || '—'],
  ['Subcategory', (p) => p.subcategory || '—'],
  ['Origin Country', (p) => p.origin || '—'],
  ['Supplier (Verified Demo)', (p) => p.supplier?.companyName || '—'],
  ['Indicative Price (unconfirmed)', (p) => formatIndicativePrice(p.indicativePrice)],
  ['MOQ & Unit', (p) => `${p.moq} ${p.unit}`],
  ['HS Code', (p) => p.hsCode || 'TBD'],
  ['Material', (p) => p.specs?.material || '—'],
  ['Grade', (p) => p.specs?.grade || '—'],
  ['Dimensions', (p) => p.specs?.dimensions || '—'],
  ['Weight', (p) => p.specs?.weight || '—'],
  ['Capacity / Output', (p) => p.specs?.capacity || '—'],
  ['Model Number', (p) => p.specs?.modelNumber || '—'],
  ['Packaging Type', (p) => p.packaging?.type || '—'],
  ['Bulk Packaging', (p) => p.packaging?.bulkPackaging || '—'],
  ['Custom / Private Label', (p) => `${p.packaging?.customizable ? 'Custom pack' : 'Standard'}${p.packaging?.privateLabel ? ' • Private label' : ''}`],
  ['Availability & Lead Time', (p) => `${(p.availability?.status || '').replaceAll('-', ' ')} (${p.availability?.leadTimeDays || 'TBD'})`],
  ['Incoterms', (p) => (p.incoterms || []).join(', ') || 'On request'],
];

export default function ComparisonSection({
  products,
  compareIds,
  onToggleCompare,
  onClearCompare,
  onQuickCompareSample,
  onRequestQuote,
}) {
  const selected = compareIds
    .map((id) => products.find((p) => p._id === id))
    .filter(Boolean);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
      <SectionHeader
        number="20"
        title="Product Comparison"
        subtitle="Compare up to 4 approved demo listings side by side across specifications, material, grade, origin, MOQ, packaging, and trade terms."
        badge={`${selected.length}/4 Selected`}
        action={
          selected.length > 0 && (
            <button
              type="button"
              onClick={onClearCompare}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-600"
            >
              <Trash2 size={13} /> Clear Table
            </button>
          )
        }
      />

      {selected.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
          <ArrowLeftRight size={28} className="mx-auto text-[#ff6a00]" />
          <p className="mt-2 text-sm font-semibold text-[#14143c]">
            No products selected for comparison yet.
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Click the compare icon on any product card above, or load two featured listings to test the comparison matrix.
          </p>
          <button
            type="button"
            onClick={onQuickCompareSample}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#14143c] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1f1f58]"
          >
            <Plus size={14} /> Compare 2 Featured Demo Listings
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="w-48 p-4 font-bold text-[#14143c]">Attribute</th>
                {selected.map((p) => (
                  <th key={p._id} className="min-w-[200px] border-l border-gray-200 p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                          <ShieldCheck size={11} /> Verified Demo
                        </span>
                        <p className="mt-1 text-sm font-bold text-[#14143c]">{p.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(p._id)}
                        className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-red-600"
                        title="Remove from comparison"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestQuote(p)}
                      className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[#ff6a00] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#e85d00]"
                    >
                      <MessageSquare size={12} /> Request Quote
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, getter], idx) => (
                <tr key={label} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="border-t border-gray-100 p-3 font-semibold text-gray-600">{label}</td>
                  {selected.map((p) => (
                    <td
                      key={`${label}-${p._id}`}
                      className="border-t border-l border-gray-100 p-3 capitalize text-[#14143c]"
                    >
                      {getter(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}