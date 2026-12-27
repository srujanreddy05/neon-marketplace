export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const INCOTERMS_2020 = [
  'EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF',
  'CPT', 'CIP', 'DAP', 'DPU', 'DDP',
];

function getToken() {
  return localStorage.getItem('neon_token') || '';
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  const token = getToken();
  if (auth || token) {
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const isFormData = body instanceof FormData;
  if (body && !isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `API request failed (${res.status})`);
  return data;
}

export const api = {
  getStats: () => request('/api/stats'),
  getCategories: () => request('/api/categories'),
  getSuppliers: () => request('/api/suppliers'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return request(`/api/products${qs ? `?${qs}` : ''}`);
  },
  recordView: (id) => request(`/api/products/${id}/view`, { method: 'POST' }),
  submitEnquiry: (formData) => request('/api/enquiries', { method: 'POST', body: formData }),
  trackEnquiry: (ref, email) => {
    const qs = new URLSearchParams({ ref: ref.trim(), email: email.trim() }).toString();
    return request(`/api/enquiries/track?${qs}`);
  },

  // Auth & onboarding (Sections 57–58)
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  registerBuyer: (payload) =>
    request('/api/auth/register-buyer', { method: 'POST', body: payload }),
  registerSupplier: (payload) =>
    request('/api/auth/register-supplier', { method: 'POST', body: payload }),
  getMe: () => request('/api/auth/me', { auth: true }),

  // Buyer Dashboard (Section 55)
  getBuyerDashboard: () => request('/api/buyer/dashboard', { auth: true }),
  toggleBuyerWishlist: (productId) =>
    request(`/api/buyer/wishlist/${productId}`, { method: 'POST', auth: true }),
  saveBuyerComparison: (productIds) =>
    request('/api/buyer/comparisons', { method: 'POST', body: { productIds }, auth: true }),

  // Supplier Dashboard & Sell on NEON (Sections 56 & 59)
  getSupplierDashboard: () => request('/api/supplier/dashboard', { auth: true }),
  createSupplierProduct: (payload) =>
    request('/api/supplier/products', { method: 'POST', body: payload, auth: true }),
  updateSupplierProduct: (id, payload) =>
    request(`/api/supplier/products/${id}`, { method: 'PATCH', body: payload, auth: true }),
  sendSupplierQuote: (id, payload) =>
    request(`/api/supplier/enquiries/${id}/quote`, { method: 'PATCH', body: payload, auth: true }),

  // Admin approval & verification workflow
  getAdminDashboard: () => request('/api/admin/dashboard', { auth: true }),
  updateSupplierVerification: (id, verificationStatus) =>
    request(`/api/admin/suppliers/${id}/status`, {
      method: 'PATCH',
      body: { verificationStatus },
      auth: true,
    }),
  updateProductApproval: (id, status) =>
    request(`/api/admin/products/${id}/status`, {
      method: 'PATCH',
      body: { status },
      auth: true,
    }),
};

export function formatIndicativePrice(price) {
  if (!price || price.min == null) return 'Quote on request';
  const cur = price.currency || 'USD';
  const fmt = (n) => Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (price.min === price.max) return `${cur} ${fmt(price.min)}`;
  return `${cur} ${fmt(price.min)} – ${fmt(price.max)}`;
}

export const SECTOR_META = [
  {
    key: 'industrial',
    sectionNumber: '13',
    title: 'Industrial & Commercial Products',
    subtitle: 'Machinery, raw materials, building supplies, packaging, PPE, and marine cargo equipment.',
    highlights: ['Industrial machinery', 'Manufacturing equipment', 'Raw materials', 'Safety & logistics gear'],
  },
  {
    key: 'agriculture-food',
    sectionNumber: '14',
    title: 'Agricultural & Food Products',
    subtitle: 'Bulk grains, processed fruits, and trade-ready agricultural commodities.',
    highlights: ['Grains & cereals', 'Processed food products', 'Agri commodities', 'Bulk export sacks & drums'],
  },
  {
    key: 'electronics',
    sectionNumber: '15',
    title: 'Electronics & Technology Products',
    subtitle: 'Industrial lighting, automation drives, electrical assemblies, and solar power modules.',
    highlights: ['Electrical equipment', 'Motor control & automation', 'Renewable energy', 'Industrial electronics'],
  },
  {
    key: 'automotive',
    sectionNumber: '16',
    title: 'Automotive & Transportation Products',
    subtitle: 'OEM-style replacement components, chassis spares, and fleet supply essentials.',
    highlights: ['Automotive spare parts', 'Brake & chassis systems', 'Fleet assemblies', 'Transport equipment'],
  },
  {
    key: 'medical',
    sectionNumber: '17',
    title: 'Medical & Healthcare Products',
    subtitle: 'Clinical monitoring units and medical consumables. Always verify destination import approvals.',
    highlights: ['Hospital equipment', 'Medical consumables', 'Compliance verification', 'Bulk institutional packs'],
  },
  {
    key: 'consumer',
    sectionNumber: '18',
    title: 'Consumer & Lifestyle Products',
    subtitle: 'Apparel, commercial furniture, and retail drinkware ready for private labeling.',
    highlights: ['Clothing & garments', 'Commercial furniture', 'Home & drinkware', 'Private-label programs'],
  },
];