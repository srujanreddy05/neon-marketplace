import { useState } from 'react';
import { X, AlertCircle, UserPlus, Building2, LogIn } from 'lucide-react';
import { api } from '../lib/api';

export default function AuthModal({ initialMode = 'login', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    companyName: '',
    country: 'India',
    city: '',
    capabilities: '',
    exportMarkets: '',
    description: '',
  });

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let data;
      if (mode === 'login') {
        data = await api.login({ email: form.email, password: form.password });
      } else if (mode === 'buyer') {
        data = await api.registerBuyer({
          name: form.name,
          email: form.email,
          password: form.password,
          company: form.company,
          country: form.country,
        });
      } else {
        data = await api.registerSupplier({
          name: form.name,
          email: form.email,
          password: form.password,
          companyName: form.companyName,
          country: form.country,
          city: form.city,
          capabilities: form.capabilities,
          exportMarkets: form.exportMarkets,
          description: form.description,
        });
      }
      onSuccess?.(data);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff6a00]">
              {mode === 'login'
                ? 'Account Access'
                : mode === 'buyer'
                  ? 'Section 57 • Become a Buyer'
                  : 'Section 58 • Become a Supplier'}
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#14143c]">
              {mode === 'login'
                ? 'Sign in to NEON'
                : mode === 'buyer'
                  ? 'Create Buyer Account'
                  : 'Register Supplier Account'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode switch */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-gray-100 p-1 text-xs font-semibold">
          {[
            ['login', 'Sign In', LogIn],
            ['buyer', 'Buyer', UserPlus],
            ['supplier', 'Supplier', Building2],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key);
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition ${
                mode === key ? 'bg-white text-[#ff6a00] shadow-sm' : 'text-gray-600 hover:text-[#14143c]'
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            <AlertCircle size={15} className="shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          {mode !== 'login' && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">Business Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Password * {mode !== 'login' && <span className="text-gray-400">(min 6 chars)</span>}
            </label>
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
            />
          </div>

          {mode === 'buyer' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">Company</label>
                <input
                  value={form.company}
                  onChange={(e) => set('company', e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">Country</label>
                <input
                  value={form.country}
                  onChange={(e) => set('country', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
            </div>
          )}

          {mode === 'supplier' && (
            <div className="space-y-3 border-t border-gray-100 pt-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
                New supplier accounts start with <strong>pending verification</strong>. Profiles and submitted listings stay hidden from public marketplace results until approved by an admin.
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">Company Name *</label>
                <input
                  required
                  value={form.companyName}
                  onChange={(e) => set('companyName', e.target.value)}
                  placeholder="Registered business name"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-gray-600">Country *</label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => set('country', e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-gray-600">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => set('city', e.target.value)}
                    placeholder="e.g. Pune, Mumbai"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">
                  Capabilities (comma-separated)
                </label>
                <input
                  value={form.capabilities}
                  onChange={(e) => set('capabilities', e.target.value)}
                  placeholder="Bulk packing, OEM fabrication, Private label"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">
                  Export Markets (comma-separated)
                </label>
                <input
                  value={form.exportMarkets}
                  onChange={(e) => set('exportMarkets', e.target.value)}
                  placeholder="UAE, Germany, United States"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-gray-600">Business Overview</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Primary product lines and manufacturing overview..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-[#ff6a00] py-2.5 text-sm font-semibold text-white transition hover:bg-[#e85d00] disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'buyer'
                  ? 'Create Buyer Account'
                  : 'Register Supplier Account'}
          </button>
        </form>
      </div>
    </div>
  );
}