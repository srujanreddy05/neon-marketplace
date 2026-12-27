import { useState } from 'react';
import { INCOTERMS_2020 } from '../lib/api';

const SELLER_FREIGHT = ['CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

function whoPays(term) {
  return {
    freight: SELLER_FREIGHT.includes(term) ? 'Seller' : 'Buyer',
    insurance: ['CIF', 'CIP'].includes(term) ? 'Seller'
      : ['DAP', 'DPU', 'DDP'].includes(term) ? 'Seller’s risk (optional cover)'
      : 'Buyer (optional)',
    duty: term === 'DDP' ? 'Seller' : 'Buyer',
  };
}

const fields = [
  ['goods', 'Quoted goods price'],
  ['freight', 'Main freight'],
  ['insurance', 'Insurance'],
  ['duty', 'Import duty and taxes'],
];

export default function TradeCostHelper() {
  const [term, setTerm] = useState('FOB');
  const [cost, setCost] = useState({ goods: '', freight: '', insurance: '', duty: '' });
  const pays = whoPays(term);

  const total = fields.reduce((sum, [key]) => {
    const buyerPays = key === 'goods' || pays[key].startsWith('Buyer');
    return buyerPays ? sum + Math.max(0, Number(cost[key]) || 0) : sum;
  }, 0);

  return (
    <section id="trade-cost-helper" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 text-[#14143c]">
      <h2 className="text-2xl font-bold">Trade Cost Helper</h2>
      <p className="mt-1 text-gray-600">See who pays what under Incoterms 2020.</p>

      <div className="mt-5 grid gap-6 rounded-2xl border border-gray-200 p-6 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            Incoterm
            <select value={term} onChange={(e) => setTerm(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2">
              {INCOTERMS_2020.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          {fields.map(([key, label]) => (
            <label key={key} className="block text-sm font-semibold">
              {label}
              <input type="number" min="0" value={cost[key]}
                onChange={(e) => setCost({ ...cost, [key]: e.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2" />
            </label>
          ))}
        </div>

        <div className="rounded-2xl bg-orange-50 p-6">
          {fields.slice(1).map(([key, label]) => (
            <p key={key} className="flex justify-between gap-4 border-b border-orange-100 py-3">
              <span>{label}</span>
              <strong className="text-right">{pays[key]}</strong>
            </p>
          ))}
          <p className="mt-6 text-sm">Estimated buyer total</p>
          <p className="text-3xl font-bold text-orange-600">{total.toLocaleString()}</p>
          <p className="mt-3 text-xs text-gray-500">
            Estimate only. Use one currency for all fields. Port, handling and local delivery
            charges are not included. Confirm terms in your contract.
          </p>
        </div>
      </div>
    </section>
  );
}