import { useMemo } from 'react';
import { Filter, RotateCcw, Search, ShieldCheck, Paperclip, X } from 'lucide-react';
import SectionHeader from './SectionHeader';
import ProductCard from './ProductCard';

export default function AdvancedCatalog({
  categories,
  products,
  filters,
  onChangeFilter,
  onResetFilters,
  uploadedFile,
  onClearFile,
  wishlist,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onRequestQuote,
}) {
  const options = useMemo(() => {
    const subcategories = Array.from(
      new Set(
        products
          .filter((p) => !filters.category || p.category?.slug === filters.category)
          .map((p) => p.subcategory)
          .filter(Boolean)
      )
    ).sort();

    const origins = Array.from(new Set(products.map((p) => p.origin).filter(Boolean))).sort();
    const supplierCountries = Array.from(
      new Set(products.map((p) => p.supplier?.country).filter(Boolean))
    ).sort();

    return { subcategories, origins, supplierCountries };
  }, [products, filters.category]);

  const filtered = useMemo(() => {
    const q = (filters.q || '').trim().toLowerCase();

    const matches = products.filter((p) => {
      if (filters.verifiedOnly && p.supplier?.verificationStatus !== 'verified') {
        return false;
      }
      if (filters.category && p.category?.slug !== filters.category) return false;
      if (filters.subcategory && p.subcategory !== filters.subcategory) return false;
      if (filters.origin && p.origin !== filters.origin) return false;
      if (filters.supplierCountry && p.supplier?.country !== filters.supplierCountry) return false;
      if (filters.tradeType === 'export' && !['export', 'both'].includes(p.tradeType)) return false;
      if (filters.tradeType === 'import' && !['import', 'both'].includes(p.tradeType)) return false;
      if (filters.availability && p.availability?.status !== filters.availability) return false;

      if (filters.moqMax !== '' && !Number.isNaN(Number(filters.moqMax))) {
        if (p.moq > Number(filters.moqMax)) return false;
      }
      if (filters.priceMin !== '' && !Number.isNaN(Number(filters.priceMin))) {
        if ((p.indicativePrice?.max ?? 0) < Number(filters.priceMin)) return false;
      }
      if (filters.priceMax !== '' && !Number.isNaN(Number(filters.priceMax))) {
        if ((p.indicativePrice?.min ?? Infinity) > Number(filters.priceMax)) return false;
      }

      if (q) {
        const haystack = [
          p.name,
          p.shortDescription,
          p.description,
          p.subcategory,
          p.category?.name,
          p.origin,
          p.hsCode,
          p.supplier?.companyName,
          p.specs?.material,
          p.specs?.grade,
          ...(p.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...matches];
    if (filters.sort === 'popular') {
      sorted.sort((a, b) => (b.views || 0) - (a.views || 0) || (b.enquiriesCount || 0) - (a.enquiriesCount || 0));
    } else if (filters.sort === 'trending') {
      sorted.sort(
        (a, b) =>
          (b.enquiriesCount || 0) * 3 + (b.views || 0) -
          ((a.enquiriesCount || 0) * 3 + (a.views || 0))
      );
    } else if (filters.sort === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (filters.sort === 'price_asc') {
      sorted.sort((a, b) => (a.indicativePrice?.min ?? 0) - (b.indicativePrice?.min ?? 0));
    } else if (filters.sort === 'price_desc') {
      sorted.sort((a, b) => (b.indicativePrice?.min ?? 0) - (a.indicativePrice?.min ?? 0));
    } else {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return sorted;
  }, [products, filters]);

  const activeCount = Object.entries(filters).filter(
    ([k, v]) => !['sort', 'verifiedOnly'].includes(k) && String(v).trim() !== ''
  ).length;

  return (
    <section id="catalog-filters" className="bg-orange-50/30 py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-10">
        <SectionHeader
          number="19"
          title="Advanced Product Filters & Search Results"
          subtitle="Filter approved demo listings by category, subcategory, origin, supplier country, indicative USD price, MOQ, availability, and specs."
          badge={`${filtered.length} of ${products.length} listings`}
          action={
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold text-[#14143c] hover:border-[#ff6a00] hover:text-[#ff6a00]"
            >
              <RotateCcw size={13} /> Reset Filters {activeCount > 0 ? `(${activeCount})` : ''}
            </button>
          }
        />

        {uploadedFile && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-[#14143c]">
            <span className="flex items-center gap-2">
              <Paperclip size={14} className="text-[#ff6a00]" />
              <span>
                Attached {uploadedFile.kind}: <strong>{uploadedFile.name}</strong> — automated visual/spec extraction will be connected in the AI step. You can refine matches using keyword filters below.
              </span>
            </span>
            <button
              type="button"
              onClick={onClearFile}
              className="inline-flex items-center gap-1 font-semibold text-[#ff6a00] hover:underline"
            >
              <X size={13} /> Remove
            </button>
          </div>
        )}

        {/* Filter panel */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#14143c]">
              <Filter size={14} className="text-[#ff6a00]" /> Filter Controls
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck size={13} /> Verified Demo Suppliers Only
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-gray-500">
                Keyword, Material, or HS Code
              </label>
              <div className="relative">
                <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
                <input
                  value={filters.q}
                  onChange={(e) => onChangeFilter('q', e.target.value)}
                  placeholder="e.g. solar, cotton, stainless, 8458, India..."
                  className="w-full rounded-xl border border-gray-200 py-2 pr-3 pl-9 text-xs outline-none focus:border-[#ff6a00]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Category</label>
              <select
                value={filters.category}
                onChange={(e) => {
                  onChangeFilter('category', e.target.value);
                  onChangeFilter('subcategory', '');
                }}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Subcategory</label>
              <select
                value={filters.subcategory}
                onChange={(e) => onChangeFilter('subcategory', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">All Subcategories</option>
                {options.subcategories.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Country of Origin</label>
              <select
                value={filters.origin}
                onChange={(e) => onChangeFilter('origin', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">Any Origin</option>
                {options.origins.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Supplier Country</label>
              <select
                value={filters.supplierCountry}
                onChange={(e) => onChangeFilter('supplierCountry', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">Any Supplier Country</option>
                {options.supplierCountries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Trade Direction</label>
              <select
                value={filters.tradeType}
                onChange={(e) => onChangeFilter('tradeType', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">Export &amp; Import</option>
                <option value="export">Export Ready</option>
                <option value="import">Import Sourcing</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Availability</label>
              <select
                value={filters.availability}
                onChange={(e) => onChangeFilter('availability', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="">Any Status</option>
                <option value="in-stock">In Stock</option>
                <option value="made-to-order">Made to Order</option>
                <option value="out-of-stock">Out of Stock</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Min Indicative USD</label>
              <input
                type="number"
                min="0"
                value={filters.priceMin}
                onChange={(e) => onChangeFilter('priceMin', e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Max Indicative USD</label>
              <input
                type="number"
                min="0"
                value={filters.priceMax}
                onChange={(e) => onChangeFilter('priceMax', e.target.value)}
                placeholder="e.g. 2500"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Max MOQ</label>
              <input
                type="number"
                min="1"
                value={filters.moqMax}
                onChange={(e) => onChangeFilter('moqMax', e.target.value)}
                placeholder="e.g. 200"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-500">Sort By</label>
              <select
                value={filters.sort}
                onChange={(e) => onChangeFilter('sort', e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#ff6a00]"
              >
                <option value="featured">Featured First</option>
                <option value="popular">Most Viewed (Popular)</option>
                <option value="trending">Most Active (Trending)</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Indicative Price: Low to High</option>
                <option value="price_desc">Indicative Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#14143c]">No approved demo listings match those filters.</p>
            <p className="mt-1 text-xs text-gray-500">Try clearing one or more filters or broadening your keyword.</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 rounded-full bg-[#ff6a00] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e85d00]"
            >
              Show All {products.length} Listings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isSaved={wishlist.includes(product._id)}
                isCompared={compareIds.includes(product._id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onViewDetails={onViewDetails}
                onRequestQuote={onRequestQuote}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}