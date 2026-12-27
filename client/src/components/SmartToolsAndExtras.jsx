import { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Search,
  Camera,
  X,
  Building2,
  ShieldCheck,
  Download,
  Printer,
  Coins,
  Languages,
  ArrowRight,
  Info,
  RotateCcw,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import { formatIndicativePrice } from '../lib/api';

const DEFAULT_FX_RATES = {
  USD: 1,
  INR: 84,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.67,
};

const CURRENCY_SYMBOLS = {
  USD: 'USD ',
  INR: 'INR ',
  EUR: 'EUR ',
  GBP: 'GBP ',
  AED: 'AED ',
};

export const UI_TRANSLATIONS = {
  en: {
    label: 'English',
    navCategories: 'All categories',
    navManufacturers: 'Verified manufacturers',
    navQuote: 'Get Quote',
    navSell: 'Sell on Neon',
    heroBadge: 'SECTION 01 • GLOBAL PRODUCTS DISCOVERY',
    heroTitle: 'International Export & Import Product Marketplace',
    heroCta: 'Explore Products',
    rfqCta: 'Request a Quote',
    searchPlaceholder: 'Search products, HS codes, or origins...',
    note: 'Core interface labels preview in the selected language. Product descriptions and formal quotations remain in their source language.',
  },
  hi: {
    label: 'हिन्दी',
    navCategories: 'सभी श्रेणियां',
    navManufacturers: 'सत्यापित निर्माता',
    navQuote: 'कोटेशन लें',
    navSell: 'Neon पर बेचें',
    heroBadge: 'सेक्शन 01 • ग्लोबल प्रोडक्ट डिस्कवरी',
    heroTitle: 'अंतर्राष्ट्रीय निर्यात और आयात प्रोडक्ट मार्केटप्लेस',
    heroCta: 'उत्पाद देखें',
    rfqCta: 'कोटेशन का अनुरोध करें',
    searchPlaceholder: 'उत्पाद, HS कोड या देश खोजें...',
    note: 'यह स्विचर मुख्य इंटरफ़ेस लेबल को हिन्दी में दिखाता है। उत्पाद विवरण और औपचारिक कोटेशन अपनी मूल भाषा में रहते हैं।',
  },
  es: {
    label: 'Español',
    navCategories: 'Todas las categorías',
    navManufacturers: 'Fabricantes verificados',
    navQuote: 'Solicitar cotización',
    navSell: 'Vender en Neon',
    heroBadge: 'SECCIÓN 01 • DESCUBRIMIENTO GLOBAL',
    heroTitle: 'Mercado Internacional de Exportación e Importación',
    heroCta: 'Explorar productos',
    rfqCta: 'Pedir cotización',
    searchPlaceholder: 'Buscar productos, códigos HS u origen...',
    note: 'Este selector muestra etiquetas principales en español. Las descripciones y cotizaciones formales permanecen en su idioma original.',
  },
};

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'need', 'want', 'find', 'show', 'search', 'looking', 'for',
  'from', 'with', 'in', 'to', 'of', 'the', 'a', 'an', 'and', 'or', 'buy',
  'get', 'under', 'below', 'max', 'moq', 'products', 'product',
]);

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function SmartToolsAndExtras({
  products = [],
  suppliers = [],
  categories = [],
  language = 'en',
  onLanguageChange,
  currency = 'USD',
  onCurrencyChange,
  onViewDetails,
  onRequestQuote,
}) {
  // Section 47: Smart Discovery Assistant (rule-based)
  const [discoveryQuery, setDiscoveryQuery] = useState('solar Vietnam');

  // Section 48: Product Matching
  const [baseProductId, setBaseProductId] = useState('');

  // Section 49: Image / Visual Spec Search (preview + keyword filter)
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageKeywords, setImageKeywords] = useState('');

  // Section 50: Smart Supplier Matching
  const [supCat, setSupCat] = useState('');
  const [supCountry, setSupCountry] = useState('');
  const [supKeyword, setSupKeyword] = useState('');

  // Section 51: Downloadable Data Sheet
  const [sheetProductId, setSheetProductId] = useState('');

  // Section 52: Multi-Currency Indicative Converter (editable static reference rates)
  const [fxRates, setFxRates] = useState(DEFAULT_FX_RATES);
  const [fxProductId, setFxProductId] = useState('');
  const [fxQty, setFxQty] = useState('');

  useEffect(() => {
    if (products.length === 0) return;
    setBaseProductId((cur) => cur || products[0]._id);
    setSheetProductId((cur) => cur || products[0]._id);
    setFxProductId((cur) => cur || products[0]._id);
  }, [products]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('');
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const origins = useMemo(
    () => Array.from(new Set(products.map((p) => p.origin).filter(Boolean))).sort(),
    [products]
  );

  // Section 47 matching logic (deterministic keyword/filter scoring — no external LLM)
  const discoveryMatches = useMemo(() => {
    const raw = discoveryQuery.trim().toLowerCase();
    if (!raw) return products.slice(0, 4).map((p) => ({ product: p, reasons: ['Featured catalog sample'] }));

    const moqMatch = raw.match(/(?:under|below|max|moq\s*<=?)\s*(\d+)/);
    const moqCap = moqMatch ? Number(moqMatch[1]) : null;
    const wantExport = /\bexport\b/.test(raw);
    const wantImport = /\bimport\b/.test(raw);
    const tokens = raw
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

    return products
      .map((p) => {
        let score = 0;
        const reasons = [];
        const nameL = (p.name || '').toLowerCase();
        const catL = `${p.category?.name || ''} ${p.subcategory || ''}`.toLowerCase();
        const descL = `${p.shortDescription || ''} ${(p.tags || []).join(' ')} ${p.hsCode || ''}`.toLowerCase();
        const originL = (p.origin || '').toLowerCase();

        if (originL && raw.includes(originL)) {
          score += 3;
          reasons.push(`Origin: ${p.origin}`);
        }
        if (wantExport && (p.tradeType === 'export' || p.tradeType === 'both')) {
          score += 2;
          reasons.push('Export-ready');
        }
        if (wantImport && (p.tradeType === 'import' || p.tradeType === 'both')) {
          score += 2;
          reasons.push('Import sourcing');
        }
        if (moqCap !== null && Number(p.moq) <= moqCap) {
          score += 2;
          reasons.push(`MOQ ≤ ${moqCap}`);
        }
        for (const t of tokens) {
          if (nameL.includes(t)) {
            score += 3;
            reasons.push(`Name matches "${t}"`);
          } else if (catL.includes(t)) {
            score += 2;
            reasons.push(`Category matches "${t}"`);
          } else if (descL.includes(t)) {
            score += 1;
            reasons.push(`Spec/HS matches "${t}"`);
          }
        }
        return { product: p, score, reasons: [...new Set(reasons)].slice(0, 3) };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [discoveryQuery, products]);

  // Section 48 matching logic (catalog attribute similarity)
  const baseProduct = useMemo(
    () => products.find((p) => p._id === baseProductId) || products[0] || null,
    [products, baseProductId]
  );

  const matchedProducts = useMemo(() => {
    if (!baseProduct) return [];
    const baseDests = new Set(baseProduct.exportDestinations || []);
    return products
      .filter((p) => p._id !== baseProduct._id)
      .map((p) => {
        let score = 0;
        const reasons = [];
        if (p.category?.slug && p.category.slug === baseProduct.category?.slug) {
          score += 4;
          reasons.push('Same category');
        } else if (p.sectorGroup === baseProduct.sectorGroup) {
          score += 2;
          reasons.push('Same sector');
        }
        if (p.origin === baseProduct.origin) {
          score += 1;
          reasons.push(`Same origin (${p.origin})`);
        }
        if (p.tradeType === baseProduct.tradeType || p.tradeType === 'both') {
          score += 1;
          reasons.push('Compatible trade type');
        }
        const sharedDest = (p.exportDestinations || []).find((d) => baseDests.has(d));
        if (sharedDest) {
          score += 1;
          reasons.push(`Shared market: ${sharedDest}`);
        }
        return { product: p, score, reasons };
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          ((b.product.enquiriesCount || 0) + (b.product.views || 0)) -
            ((a.product.enquiriesCount || 0) + (a.product.views || 0))
      )
      .slice(0, 4);
  }, [baseProduct, products]);

  // Section 49 filename + keyword filter
  const handleImagePick = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setImageFile(picked);
    const baseWords = picked.name
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim();
    if (!imageKeywords.trim() && baseWords) setImageKeywords(baseWords);
  };

  const imageMatches = useMemo(() => {
    const tokens = imageKeywords
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3);
    if (tokens.length === 0) return [];
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.category?.name || ''} ${p.subcategory || ''} ${p.origin} ${p.hsCode || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
        return tokens.some((t) => hay.includes(t));
      })
      .slice(0, 4);
  }, [imageKeywords, products]);

  // Section 50 supplier matching
  const matchedSuppliers = useMemo(() => {
    const kw = supKeyword.trim().toLowerCase();
    return suppliers
      .map((s) => {
        const listedProducts = products.filter((p) => p.supplier?._id === s._id);
        let score = 0;
        const reasons = [];
        if (supCat && (s.categories || []).some((c) => c.slug === supCat || c._id === supCat)) {
          score += 3;
          reasons.push('Category match');
        }
        if (supCountry && (s.country || '').toLowerCase() === supCountry.toLowerCase()) {
          score += 2;
          reasons.push(`Located in ${s.country}`);
        }
        if (kw) {
          const hay = `${s.companyName} ${(s.capabilities || []).join(' ')} ${(s.exportMarkets || []).join(' ')} ${s.description || ''}`.toLowerCase();
          if (hay.includes(kw)) {
            score += 3;
            reasons.push(`Matches "${supKeyword.trim()}"`);
          }
        }
        return { supplier: s, count: listedProducts.length, score, reasons };
      })
      .filter((item) => (!supCat && !supCountry && !kw ? true : item.score > 0))
      .sort((a, b) => b.score - a.score || b.count - a.count);
  }, [suppliers, products, supCat, supCountry, supKeyword]);

  // Section 51 data sheet helpers
  const sheetProduct = useMemo(
    () => products.find((p) => p._id === sheetProductId) || products[0] || null,
    [products, sheetProductId]
  );

  const handleDownloadCsv = () => {
    if (!sheetProduct) return;
    const rows = [
      ['Field', 'Value'],
      ['Product Name', sheetProduct.name],
      ['Record Type', sheetProduct.isDemo ? 'Demo Listing (Indicative)' : 'Approved Listing'],
      ['Category', sheetProduct.category?.name || ''],
      ['Subcategory', sheetProduct.subcategory || ''],
      ['HS Heading (Ref)', sheetProduct.hsCode || 'TBD'],
      ['Origin Country', sheetProduct.origin || ''],
      ['Trade Type', sheetProduct.tradeType || ''],
      ['MOQ', `${sheetProduct.moq} ${sheetProduct.unit}`],
      ['Indicative Price (Unconfirmed)', formatIndicativePrice(sheetProduct.indicativePrice)],
      ['Incoterms', (sheetProduct.incoterms || []).join(' / ')],
      ['Packaging', sheetProduct.packaging?.type || 'Standard export packing'],
      ['Lead Time', sheetProduct.availability?.leadTimeDays || 'Confirm via RFQ'],
      ['Supplier', sheetProduct.supplier?.companyName || ''],
      ...Object.entries(sheetProduct.specs || {})
        .filter(([, v]) => v)
        .map(([k, v]) => [`Spec: ${k}`, v]),
    ];
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(sheetProduct.slug || 'product').replace(/[^a-z0-9-]/gi, '_')}-datasheet.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePrintSheet = () => {
    if (!sheetProduct) return;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    const specRows = Object.entries(sheetProduct.specs || {})
      .filter(([, v]) => v)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;text-transform:capitalize;">${escapeHtml(
            k.replace(/([A-Z])/g, ' $1')
          )}</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(v)}</td></tr>`
      )
      .join('');

    win.document.write(`<!doctype html>
<html>
<head><title>${escapeHtml(sheetProduct.name)} — Data Sheet</title></head>
<body style="font-family:Arial,sans-serif;padding:32px;color:#14143c;max-width:740px;margin:auto;">
  <div style="border-bottom:3px solid #ff6a00;padding-bottom:12px;margin-bottom:20px;">
    <div style="font-size:11px;color:#ff6a00;font-weight:bold;">NEON GLOBAL MARKETPLACE • PRODUCT DATA SHEET</div>
    <h1 style="margin:6px 0 4px;">${escapeHtml(sheetProduct.name)}</h1>
    <div style="font-size:12px;color:#555;">${escapeHtml(sheetProduct.category?.name || '')} • Origin: ${escapeHtml(sheetProduct.origin)} • HS Ref: ${escapeHtml(sheetProduct.hsCode || 'TBD')}</div>
  </div>
  <p style="font-size:13px;line-height:1.5;">${escapeHtml(sheetProduct.description || sheetProduct.shortDescription || '')}</p>
  <h3 style="margin-top:20px;">Commercial Summary (Indicative)</h3>
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">Indicative Price</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(formatIndicativePrice(sheetProduct.indicativePrice))} (not a confirmed quotation)</td></tr>
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">MOQ</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(sheetProduct.moq)} ${escapeHtml(sheetProduct.unit)}</td></tr>
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">Incoterms</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml((sheetProduct.incoterms || []).join(', ') || 'On request')}</td></tr>
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">Packaging</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(sheetProduct.packaging?.type || 'Standard export packing')}</td></tr>
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">Lead Time</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(sheetProduct.availability?.leadTimeDays || 'Confirm via RFQ')}</td></tr>
    <tr><td style="padding:6px;border:1px solid #ddd;font-weight:600;">Supplier</td><td style="padding:6px;border:1px solid #ddd;">${escapeHtml(sheetProduct.supplier?.companyName || '')}</td></tr>
  </table>
  ${specRows ? `<h3 style="margin-top:20px;">Technical Specifications</h3><table style="width:100%;border-collapse:collapse;font-size:12px;">${specRows}</table>` : ''}
  <p style="margin-top:24px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:10px;">
    Note: Seeded demo catalog data shown for preview. Verify HS tariff line, compliance approvals, and final pricing via formal quotation before ordering.
  </p>
</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  // Section 52 FX calculations
  const fxProduct = useMemo(
    () => products.find((p) => p._id === fxProductId) || products[0] || null,
    [products, fxProductId]
  );

  const activeRate = Number(fxRates[currency]) > 0 ? Number(fxRates[currency]) : 1;
  const effectiveQty = fxQty && Number(fxQty) > 0 ? Number(fxQty) : fxProduct?.moq || 1;
  const fmtMoney = (usdVal) => {
    const converted = usdVal * activeRate;
    return `${CURRENCY_SYMBOLS[currency] || `${currency} `}${converted.toLocaleString(undefined, {
      maximumFractionDigits: converted >= 100 ? 0 : 2,
    })}`;
  };

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <>
      {/* Section 47: Smart Product Discovery */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="47"
            title="AI-Style Product Discovery Assistant"
            subtitle="Describe what you need in plain words (product, origin country, export/import, or max MOQ) to rank matching catalog items."
            badge="Keyword-Based Assistant"
          />
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm text-xs">
            <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
              <Info size={15} className="mt-0.5 shrink-0" />
              <p>
                Runs deterministic keyword, origin, trade-direction, and MOQ matching directly over MongoDB records — no external LLM API key is connected in this demo build.
              </p>
            </div>
            <div className="relative">
              <Search size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" />
              <input
                value={discoveryQuery}
                onChange={(e) => setDiscoveryQuery(e.target.value)}
                placeholder="Try: 'solar Vietnam', 'rice export India', or 'gloves under 1000'"
                className="w-full rounded-2xl border border-gray-300 py-3 pr-4 pl-10 text-sm outline-none focus:border-[#ff6a00]"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {['solar Vietnam', 'basmati rice India export', 'CNC lathe Germany', 'PPE helmet under 200'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setDiscoveryQuery(sample)}
                  className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-medium text-[#14143c] hover:bg-orange-100"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {discoveryMatches.map(({ product, reasons }) => (
                <div key={product._id} className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-gray-50/70 p-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#ff6a00]">
                      {product.category?.name}
                    </span>
                    <h4 className="mt-1 text-sm font-bold text-[#14143c]">{product.name}</h4>
                    <p className="mt-1 text-[11px] text-gray-600">
                      {product.origin} • MOQ {product.moq} {product.unit}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {reasons.map((r) => (
                        <span key={r} className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(product)}
                      className="flex-1 rounded-lg border border-gray-300 bg-white py-1.5 font-semibold text-[#14143c] hover:border-[#ff6a00]"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestQuote?.(product)}
                      className="flex-1 rounded-lg bg-[#ff6a00] py-1.5 font-semibold text-white hover:bg-[#e85d00]"
                    >
                      Quote
                    </button>
                  </div>
                </div>
              ))}
              {discoveryMatches.length === 0 && (
                <p className="col-span-full py-4 text-center text-gray-500">
                  No catalog entries matched those keywords. Try broadening the phrase or picking a sample pill above.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sections 48 & 49: Smart Product Matching + Image / Spec Search */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Section 48 */}
          <div>
            <SectionHeader
              number="48"
              title="Smart Product Matching"
              subtitle="Select any listing to surface comparable alternatives ranked by shared category, sector, origin, and target market."
              badge="Attribute Scoring"
            />
            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              <label className="mb-1 block text-[11px] font-semibold text-gray-600">
                Reference Listing
              </label>
              <select
                value={baseProductId}
                onChange={(e) => setBaseProductId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              >
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.origin})
                  </option>
                ))}
              </select>

              <div className="mt-4 space-y-2.5">
                {matchedProducts.map(({ product, reasons }) => (
                  <div key={product._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[#14143c]">{product.name}</p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {reasons.length ? reasons.join(' • ') : 'Catalog alternative'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(product)}
                      className="rounded-full border border-gray-300 bg-white px-3 py-1 font-semibold hover:border-[#ff6a00] hover:text-[#ff6a00]"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 49 */}
          <div>
            <SectionHeader
              number="49"
              title="Image & Spec Reference Search"
              subtitle="Attach a reference photo to preview it alongside keyword matching before submitting an RFQ or sourcing brief."
              badge="Preview + Keywords"
            />
            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
                <Info size={14} className="mt-0.5 shrink-0" />
                <p>
                  Pixel-level visual similarity requires an external vision API. Here, uploading an image previews it locally and pulls words from the filename or your tags below to search the catalog.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-2 font-semibold text-[#14143c] hover:border-[#ff6a00] hover:text-[#ff6a00]">
                  <Camera size={14} /> Choose Reference Image
                  <input type="file" accept="image/*" hidden onChange={handleImagePick} />
                </label>
                {imageFile && (
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-200"
                  >
                    <X size={12} /> Clear
                  </button>
                )}
              </div>

              {imagePreview && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-2.5">
                  <img
                    src={imagePreview}
                    alt="Uploaded reference preview"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#14143c]">{imageFile?.name}</p>
                    <p className="text-[11px] text-gray-500">Local browser preview only</p>
                  </div>
                </div>
              )}

              <input
                value={imageKeywords}
                onChange={(e) => setImageKeywords(e.target.value)}
                placeholder="Add tags (e.g. helmet, carton, rice, LED)..."
                className="mt-3 w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              />

              {imageMatches.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {imageMatches.map((p) => (
                    <li key={p._id} className="flex items-center justify-between gap-2 rounded-xl bg-orange-50/60 px-3 py-2">
                      <span className="font-semibold text-[#14143c]">{p.name}</span>
                      <button
                        type="button"
                        onClick={() => onRequestQuote?.(p)}
                        className="font-semibold text-[#ff6a00] hover:underline"
                      >
                        Request Quote
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sections 50 & 51: Smart Supplier Matching + Downloadable Data Sheets */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="50"
            title="Smart Supplier Matching"
            subtitle="Filter verified demo suppliers by category, country, and manufacturing capabilities pulled from MongoDB."
            badge={`${matchedSuppliers.length} ${matchedSuppliers.length === 1 ? 'Match' : 'Matches'}`}
          />
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={supCat}
                onChange={(e) => setSupCat(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <select
                value={supCountry}
                onChange={(e) => setSupCountry(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              >
                <option value="">All Supplier Countries</option>
                {Array.from(new Set(suppliers.map((s) => s.country).filter(Boolean))).sort().map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                value={supKeyword}
                onChange={(e) => setSupKeyword(e.target.value)}
                placeholder="Capability / export market (e.g. OEM, UAE)"
                className="rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {matchedSuppliers.map(({ supplier, count, reasons }) => (
                <div key={supplier._id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#14143c]">
                      <Building2 size={15} className="text-[#ff6a00]" />
                      {supplier.companyName}
                    </div>
                    <ShieldCheck size={15} className="shrink-0 text-emerald-600" />
                  </div>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {supplier.city ? `${supplier.city}, ` : ''}{supplier.country} • {count} {count === 1 ? 'listing' : 'listings'}
                  </p>
                  {reasons.length > 0 && (
                    <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                      {reasons.join(' • ')}
                    </p>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-gray-600">
                    {(supplier.capabilities || []).join(', ') || supplier.description}
                  </p>
                </div>
              ))}
              {matchedSuppliers.length === 0 && (
                <p className="col-span-full py-4 text-center text-gray-500">
                  No verified demo suppliers match those exact filters.
                </p>
              )}
            </div>
          </div>

          <div className="mt-12">
            <SectionHeader
              number="51"
              title="Downloadable Product Data Sheets"
              subtitle="Export structured CSV specification sheets or open a print-ready PDF summary directly from live catalog records."
              badge="CSV & Print-to-PDF"
            />
            {sheetProduct && (
              <div className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm text-xs lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <label className="mb-1 block text-[11px] font-semibold text-gray-600">
                    Choose Approved Product
                  </label>
                  <select
                    value={sheetProductId}
                    onChange={(e) => setSheetProductId(e.target.value)}
                    className="w-full max-w-md rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} — HS {p.hsCode || 'TBD'} ({p.origin})
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-[11px] text-gray-600">
                    Includes technical specs, indicative USD estimate, MOQ ({sheetProduct.moq} {sheetProduct.unit}), Incoterms, packaging, and demo disclaimer.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#14143c] bg-white px-5 py-2.5 font-semibold text-[#14143c] hover:bg-[#14143c] hover:text-white"
                  >
                    <Download size={14} /> Download CSV
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintSheet}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6a00] px-5 py-2.5 font-semibold text-white hover:bg-[#e85d00]"
                  >
                    <Printer size={14} /> Print / Save as PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sections 52 & 53: Multi-Currency Indicative Converter + Multi-Language UI Switcher */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Section 52 */}
          <div>
            <SectionHeader
              number="52"
              title="Multi-Currency Indicative Converter"
              subtitle="Estimate catalog indicative prices across common trade currencies using editable static reference rates."
              badge="Approximate FX Preview"
            />
            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
                <span>Static demo reference rates (not live market FX). Edit the rate below to match your bank quote.</span>
                <button
                  type="button"
                  onClick={() => setFxRates(DEFAULT_FX_RATES)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-2 py-1 text-[10px] font-bold text-amber-900 ring-1 ring-amber-300"
                >
                  <RotateCcw size={10} /> Reset
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.keys(DEFAULT_FX_RATES).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onCurrencyChange?.(code)}
                    className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition ${
                      currency === code
                        ? 'bg-[#14143c] text-white'
                        : 'border border-gray-200 bg-white text-gray-700 hover:border-[#ff6a00]'
                    }`}
                  >
                    <Coins size={12} /> {code}
                  </button>
                ))}
              </div>

              {fxProduct && (
                <div className="mt-4 space-y-3">
                  <select
                    value={fxProductId}
                    onChange={(e) => setFxProductId(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#ff6a00]"
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-gray-500">Order Qty ({fxProduct.unit})</label>
                      <input
                        type="number"
                        min="1"
                        placeholder={String(fxProduct.moq || 1)}
                        value={fxQty}
                        onChange={(e) => setFxQty(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-gray-500">1 USD → {currency}</label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={fxRates[currency]}
                        onChange={(e) =>
                          setFxRates((prev) => ({ ...prev, [currency]: Number(e.target.value) || 0 }))
                        }
                        disabled={currency === 'USD'}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  {fxProduct.indicativePrice?.min != null ? (
                    <div className="rounded-2xl bg-gray-50 p-4">
                      <p className="text-[11px] text-gray-500">Indicative Unit Range ({currency}, approximate)</p>
                      <p className="mt-0.5 text-lg font-bold text-[#ff6a00]">
                        {fmtMoney(fxProduct.indicativePrice.min)} – {fmtMoney(fxProduct.indicativePrice.max)}
                      </p>
                      <p className="mt-2 text-[11px] text-gray-600">
                        Approx. subtotal for <strong>{effectiveQty} {fxProduct.unit}</strong> (excl. freight, insurance &amp; duties):{' '}
                        <strong>
                          {fmtMoney(fxProduct.indicativePrice.min * effectiveQty)} – {fmtMoney(fxProduct.indicativePrice.max * effectiveQty)}
                        </strong>
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-500">Indicative range unavailable — request a formal quote.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Section 53 */}
          <div>
            <SectionHeader
              number="53"
              title="Multi-Language UI Switcher"
              subtitle="Switch key interface labels between English, Hindi, and Spanish and update your Navbar locale display."
              badge={t.label}
            />
            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm text-xs">
              <div className="flex flex-wrap gap-2">
                {Object.entries(UI_TRANSLATIONS).map(([code, entry]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange?.(code)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold transition ${
                      language === code
                        ? 'bg-[#ff6a00] text-white'
                        : 'border border-gray-200 bg-white text-gray-700 hover:border-[#ff6a00]'
                    }`}
                  >
                    <Languages size={13} /> {entry.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-orange-100 bg-[#fff8f0] p-4">
                <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold text-[#ff6a00]">
                  {t.heroBadge}
                </span>
                <h4 className="mt-2 text-base font-bold text-[#14143c]">{t.heroTitle}</h4>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-white px-3 py-1 text-[#14143c] ring-1 ring-gray-200">
                    {t.navCategories}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-[#14143c] ring-1 ring-gray-200">
                    {t.navManufacturers}
                  </span>
                  <span className="rounded-full bg-[#ff6a00] px-3 py-1 text-white">
                    {t.rfqCta}
                  </span>
                </div>
                <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-gray-600">
                  <Sparkles size={12} className="text-[#ff6a00]" />
                  Navbar indicator updated to <strong>{t.label}-{currency}</strong>
                </p>
              </div>

              <p className="mt-3 text-[11px] text-gray-500">{t.note}</p>
              <a
                href="#section-01"
                className="mt-2 inline-flex items-center gap-1 font-semibold text-[#ff6a00] hover:underline"
              >
                See translated Section 01 headline <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}