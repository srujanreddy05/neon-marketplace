import TradeCostHelper from './components/TradeCostHelper';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  ArrowLeftRight,
  Clock,
  MessageSquare,
  FileSearch,
  X,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SectionHeader from './components/SectionHeader';
import CategoryGrid from './components/CategoryGrid';
import ProductCard from './components/ProductCard';
import ProductRail from './components/ProductRail';
import SupplierStrip from './components/SupplierStrip';
import WorldwideSourcing from './components/WorldwideSourcing';
import AdvancedCatalog from './components/AdvancedCatalog';
import ComparisonSection from './components/ComparisonSection';
import ProductSpotlight from './components/ProductSpotlight';
import SavedAndRecent from './components/SavedAndRecent';
import EnquiryForm from './components/EnquiryForm';
import EnquirySections from './components/EnquirySections';
import TradeAndTrustSections from './components/TradeAndTrustSections';
import SmartToolsAndExtras, { UI_TRANSLATIONS } from './components/SmartToolsAndExtras';
import SupportAndFooter from './components/SupportAndFooter';
import AuthModal from './components/AuthModal';
import DashboardsSection from './components/DashboardsSection';
import { api, formatIndicativePrice, SECTOR_META } from './lib/api';

const DEFAULT_FILTERS = {
  q: '',
  category: '',
  subcategory: '',
  origin: '',
  supplierCountry: '',
  tradeType: '',
  availability: '',
  priceMin: '',
  priceMax: '',
  moqMax: '',
  sort: 'featured',
  verifiedOnly: true,
};

function readStored(key, fallback = []) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Auth state
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neon_user') || 'null');
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState(null);

  const [heroTab, setHeroTab] = useState('Products');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [language, setLanguage] = useState('en');
  const [currency, setCurrency] = useState('USD');
  const activeCopy = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  const [wishlist, setWishlist] = useState(() => readStored('neon_wishlist'));
  const [recentViewedIds, setRecentViewedIds] = useState(() => readStored('neon_recent_viewed'));
  const [recentSearches, setRecentSearches] = useState(() => readStored('neon_recent_searches'));
  const [myEnquiries, setMyEnquiries] = useState(() => readStored('neon_my_enquiries'));
  const [compareIds, setCompareIds] = useState([]);

  const [spotlightId, setSpotlightId] = useState('');
  const [detailProduct, setDetailProduct] = useState(null);
  const [quoteContext, setQuoteContext] = useState(null);
  const [trackTarget, setTrackTarget] = useState(null);
  const [showTray, setShowTray] = useState(true);
  const [toast, setToast] = useState('');

  const flash = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    const [statsData, catData, supData, prodData] = await Promise.all([
      api.getStats(),
      api.getCategories(),
      api.getSuppliers(),
      api.getProducts({ limit: 100 }),
    ]);
    setStats(statsData);
    setCategories(catData);
    setSuppliers(supData);
    setProducts(prodData);
    setSpotlightId((cur) => cur || prodData.find((p) => p.isFeatured)?._id || prodData[0]?._id || '');
  }, []);

  useEffect(() => {
    localStorage.setItem('neon_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('neon_recent_viewed', JSON.stringify(recentViewedIds));
  }, [recentViewedIds]);

  useEffect(() => {
    localStorage.setItem('neon_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem('neon_my_enquiries', JSON.stringify(myEnquiries));
  }, [myEnquiries]);

  // Verify saved session token on startup
  useEffect(() => {
    const token = localStorage.getItem('neon_token');
    if (!token) return;
    api
      .getMe()
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('neon_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('neon_token');
        localStorage.removeItem('neon_user');
        setUser(null);
      });
  }, []);

  useEffect(() => {
    if (compareIds.length < 2) return;
    const prev = readStored('neon_compare_history');
    const key = [...compareIds].sort().join(',');
    if (prev[0]?.key === key) return;
    const next = [
      { key, productIds: compareIds, comparedAt: new Date().toISOString() },
      ...prev.filter((item) => item.key !== key),
    ].slice(0, 10);
    localStorage.setItem('neon_compare_history', JSON.stringify(next));

    if (user) {
      api.saveBuyerComparison(compareIds).catch(() => {});
    }
  }, [compareIds, user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    refreshPublicCatalog()
      .then(() => active && setError(''))
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Could not reach the NEON API on http://localhost:5000');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [refreshPublicCatalog]);

  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAuthSuccess = (data) => {
    localStorage.setItem('neon_token', data.token);
    localStorage.setItem('neon_user', JSON.stringify(data.user));
    setUser(data.user);
    setAuthMode(null);
    flash(
      data.user.role === 'supplier'
        ? `Signed in as ${data.user.name} (Supplier)`
        : `Welcome, ${data.user.name}!`
    );
    scrollToId(data.user.role === 'supplier' ? 'section-56' : 'section-55');
  };

  const handleLogout = () => {
    localStorage.removeItem('neon_token');
    localStorage.removeItem('neon_user');
    setUser(null);
    flash('Signed out');
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedSupplier(null);
    setUploadedFile(null);
  };

  const handleHeroTab = (tab) => {
    setHeroTab(tab);
    if (tab === 'Manufacturers') scrollToId('section-09');
    if (tab === 'Worldwide') scrollToId('section-10');
    // Uncomment the line below ONLY if clicking "AI Mode" should jump straight to Section 47
    // (leave it commented if you want to stay in the Hero and use the starter chips first)
    // if (tab === 'AI Mode') scrollToId('section-47');
  };

  const handleHeroSearch = ({ query, tab, file }) => {
    const cleanQuery = (query || '').trim();
    setUploadedFile(file || null);
    updateFilter('q', cleanQuery);

    if (cleanQuery) {
      setRecentSearches((prev) =>
        [cleanQuery, ...prev.filter((t) => t.toLowerCase() !== cleanQuery.toLowerCase())].slice(0, 8)
      );
    }

    if (tab === 'AI Mode') {
      if (!cleanQuery && !file) {
        scrollToId('section-47');
        return;
      }
      flash(`Showing keyword matches for "${cleanQuery || file?.name || 'file'}" — full assistant in Section 47`);
      scrollToId('section-19');
      return;
    }

    scrollToId('section-19');
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      flash(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
    if (user) {
      api.toggleBuyerWishlist(id).catch(() => {});
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        flash('Compare up to 4 products at a time');
        return prev;
      }
      flash('Added to comparison table (Section 20)');
      return [...prev, id];
    });
  };

  const handleViewDetails = async (product) => {
    setSpotlightId(product._id);
    setDetailProduct(product);
    setRecentViewedIds((prev) =>
      [product._id, ...prev.filter((id) => id !== product._id)].slice(0, 8)
    );
    try {
      const updated = await api.recordView(product._id);
      setProducts((prev) =>
        prev.map((p) =>
          p._id === product._id
            ? { ...p, views: updated.views, enquiriesCount: updated.enquiriesCount }
            : p
        )
      );
      setDetailProduct((cur) =>
        cur && cur._id === product._id
          ? { ...cur, views: updated.views, enquiriesCount: updated.enquiriesCount }
          : cur
      );
    } catch {
      // Non-blocking
    }
  };

  const handleRequestQuote = (product, mode) => {
    setQuoteContext({
      type: 'rfq',
      kind:
        mode === 'export'
          ? 'Export Enquiry (RFQ)'
          : mode === 'import'
            ? 'Import Enquiry (RFQ)'
            : 'Request for Quotation (RFQ)',
      initial: product
        ? {
            productId: product._id,
            supplierId: product.supplier?._id || '',
            productName: product.name,
            categoryName: product.category?.name || '',
            quantity: String(product.moq || ''),
            unit: product.unit || '',
            sourceCountry: product.origin || '',
            message: mode ? `Trade direction: ${mode.toUpperCase()}. ` : '',
          }
        : {},
    });
  };

  const handleEnquireSaved = (savedProducts) => {
    setQuoteContext({
      type: 'bulk',
      kind: 'Bulk Wishlist Enquiry',
      initial: {
        productIds: savedProducts.map((p) => p._id),
        productName: savedProducts.map((p) => p.name).join(', '),
        categoryName: 'Multiple categories',
        unit: 'mixed units',
        message: `Wishlist items:\n${savedProducts
          .map((p) => `- ${p.name} (MOQ: ${p.moq} ${p.unit}, Origin: ${p.origin})`)
          .join('\n')}`,
      },
    });
  };

  const handleEnquireSupplier = (supplier) => {
    setQuoteContext({
      type: 'rfq',
      kind: `Supplier Enquiry: ${supplier.companyName}`,
      initial: {
        supplierId: supplier._id,
        sourceCountry: supplier.country || '',
        categoryName: supplier.categories?.[0]?.name || '',
        message: `Business enquiry addressed to ${supplier.companyName} (${supplier.country}).`,
      },
    });
  };

  const handleEnquirySubmitted = async (saved) => {
    setMyEnquiries((prev) =>
      [
        {
          referenceCode: saved.referenceCode,
          email: saved.contactEmail,
          type: saved.type,
          productName: saved.productName || 'General enquiry',
          status: saved.status,
          createdAt: saved.createdAt,
        },
        ...prev.filter((item) => item.referenceCode !== saved.referenceCode),
      ].slice(0, 15)
    );
    flash(`Enquiry submitted! Ref: ${saved.referenceCode}`);
    try {
      await refreshPublicCatalog();
    } catch {
      // Non-blocking
    }
  };

  const handleJumpToTrack = (ref, email) => {
    setQuoteContext(null);
    setTrackTarget({ ref, email, ts: Date.now() });
    setTimeout(() => scrollToId('section-54'), 60);
  };

  const searchSuggestions = useMemo(() => {
    const items = [];
    for (const c of categories.slice(0, 8)) {
      items.push({ label: c.name, query: c.name.split('&')[0].trim(), kind: 'Category' });
    }
    for (const p of products) {
      items.push({ label: p.name, query: p.name, kind: 'Product' });
    }
    return items;
  }, [categories, products]);

  const productCounts = useMemo(() => {
    const map = {};
    for (const p of products) {
      const slug = p.category?.slug;
      if (slug) map[slug] = (map[slug] || 0) + 1;
    }
    return map;
  }, [products]);

  const spotlightProduct = useMemo(
    () => products.find((p) => p._id === spotlightId) || products[0] || null,
    [products, spotlightId]
  );

  const lastViewed = useMemo(
    () => (recentViewedIds[0] ? products.find((p) => p._id === recentViewedIds[0]) : null),
    [products, recentViewedIds]
  );

  const featuredProducts = useMemo(() => products.filter((p) => p.isFeatured), [products]);

  const popularProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => (b.views || 0) - (a.views || 0) || (b.enquiriesCount || 0) - (a.enquiriesCount || 0))
        .slice(0, 4),
    [products]
  );

  const trendingProducts = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            (b.enquiriesCount || 0) * 3 + (b.views || 0) -
            ((a.enquiriesCount || 0) * 3 + (a.views || 0))
        )
        .slice(0, 4),
    [products]
  );

  const newArrivals = useMemo(
    () => [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4),
    [products]
  );

  const recommendedProducts = useMemo(() => {
    if (lastViewed) {
      const related = products.filter(
        (p) =>
          p._id !== lastViewed._id &&
          (p.sectorGroup === lastViewed.sectorGroup || p.category?.slug === lastViewed.category?.slug)
      );
      if (related.length > 0) return related.slice(0, 4);
    }
    return products.filter((p) => !p.isFeatured).slice(0, 4);
  }, [products, lastViewed]);

  const exportProducts = useMemo(
    () => products.filter((p) => p.tradeType === 'export' || p.tradeType === 'both').slice(0, 4),
    [products]
  );

  const importProducts = useMemo(
    () => products.filter((p) => p.tradeType === 'import' || p.tradeType === 'both').slice(0, 4),
    [products]
  );

  const hasAnyActivity = products.some((p) => (p.views || 0) > 0 || (p.enquiriesCount || 0) > 0);
  const sharedCardProps = {
    wishlist,
    compareIds,
    onToggleWishlist: toggleWishlist,
    onToggleCompare: toggleCompare,
    onViewDetails: handleViewDetails,
    onRequestQuote: handleRequestQuote,
  };

  return (
    <div className="min-h-screen bg-white text-[#14143c] pb-20">
      <Navbar
        user={user}
        wishlistCount={wishlist.length}
        language={language}
        currency={currency}
        onLanguageChange={setLanguage}
        onCurrencyChange={setCurrency}
        onOpenAuth={(mode) => setAuthMode(mode)}
        onOpenDashboard={() => scrollToId(user?.role === 'supplier' ? 'section-56' : 'section-55')}
        onLogout={handleLogout}
        onJump={scrollToId}
      />

      <Hero
        activeTab={heroTab}
        onTabChange={handleHeroTab}
        onSearch={handleHeroSearch}
        onJump={scrollToId}
        suggestions={searchSuggestions}
        recentSearches={recentSearches}
        onClearRecent={() => setRecentSearches([])}
      />

      <section
        id="section-01"
        className="border-y border-orange-100 bg-gradient-to-r from-[#fff8f0] via-white to-[#fff8f0]"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-10">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-[#ff6a00]">
              {activeCopy.heroBadge}
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14143c] md:text-3xl">
              {activeCopy.heroTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Discover verified-demo suppliers, inspect specifications and indicative trade terms, compare offerings across 16 global categories, and submit structured quotation requests. Seeded entries are clearly marked as demo data.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#section-04"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff6a00] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e85d00]"
              >
                {activeCopy.heroCta} <ArrowRight size={16} />
              </a>
              <button
                type="button"
                onClick={() => handleRequestQuote(null)}
                className="inline-flex items-center gap-2 rounded-full border border-[#14143c] px-6 py-2.5 text-sm font-semibold text-[#14143c] transition hover:bg-[#14143c] hover:text-white"
              >
                {activeCopy.rfqCta}
              </button>
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                ['Approved Demo Listings', stats.approvedProducts],
                ['Categories', stats.categories],
                ['Verified Demo Suppliers', stats.verifiedSuppliers],
                ['Origin Countries', stats.originCountries],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-orange-100 bg-white px-4 py-3 text-center shadow-sm"
                >
                  <p className="text-2xl font-bold text-[#ff6a00]">{val}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-gray-500">{label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {loading && (
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-gray-500 md:px-10">
          Loading live marketplace data from MongoDB…
        </div>
      )}

      {!loading && error && (
        <div className="mx-auto my-8 max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={18} /> Backend connection issue
          </div>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-xs text-red-600">
            Make sure your Express server is running on port 5000 (`node src/index.js`).
          </p>
        </div>
      )}

      {!loading && !error && (
        <>
          <CategoryGrid
            categories={categories}
            productCounts={productCounts}
            selectedSlug={filters.category}
            onSelectCategory={(slug) => {
              updateFilter('category', slug);
              updateFilter('subcategory', '');
              setSelectedSupplier(null);
              if (slug) scrollToId('section-19');
            }}
          />

          {selectedSupplier && (
            <section className="mx-auto max-w-7xl px-4 pb-6 md:px-10">
              <SectionHeader
                number="09"
                title={`Portfolio: ${selectedSupplier.companyName}`}
                subtitle={`${selectedSupplier.city ? `${selectedSupplier.city}, ` : ''}${selectedSupplier.country}`}
                action={
                  <button
                    type="button"
                    onClick={() => setSelectedSupplier(null)}
                    className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold hover:bg-gray-50"
                  >
                    Close Portfolio
                  </button>
                }
              />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products
                  .filter((p) => p.supplier?._id === selectedSupplier._id)
                  .map((p) => (
                    <ProductCard key={p._id} product={p} {...sharedCardProps} />
                  ))}
              </div>
            </section>
          )}

          <ProductRail
            number="04"
            title="Featured Products"
            subtitle="Curated export-import demo listings with key specs, MOQ, origin, and verified supplier details."
            badge={`${featuredProducts.length} Featured`}
            products={featuredProducts}
            {...sharedCardProps}
          />
          <div className="bg-gray-50/60">
            <ProductRail
              number="05"
              title="Popular Products"
              subtitle={
                hasAnyActivity
                  ? 'Ranked dynamically by real buyer views and enquiry counts recorded in MongoDB.'
                  : 'No buyer views recorded yet — click "View Details" on any product to update live popularity.'
              }
              badge="Live View Activity"
              products={popularProducts}
              {...sharedCardProps}
            />
          </div>
          <ProductRail
            number="06"
            title="Trending Products"
            subtitle={
              hasAnyActivity
                ? 'Calculated from actual platform activity (enquiries weighted higher than views).'
                : 'Awaiting live buyer enquiries and views — trending badges activate automatically once activity is recorded.'
            }
            badge="Activity-Driven"
            showTrendingBadge
            products={trendingProducts}
            {...sharedCardProps}
          />
          <div className="bg-gray-50/60">
            <ProductRail
              number="07"
              title="New Arrivals"
              subtitle="Most recently published approved demo listings sorted by creation timestamp."
              badge="Latest Additions"
              products={newArrivals}
              {...sharedCardProps}
            />
          </div>
          <ProductRail
            number="08"
            title="Recommended Products"
            subtitle={
              lastViewed
                ? `Similar items related to "${lastViewed.name}" in the same category or sector.`
                : 'Click "View Details" on any product above to personalize category-based recommendations.'
            }
            badge={lastViewed ? 'Personalized' : 'Category-Based'}
            products={recommendedProducts}
            {...sharedCardProps}
          />

          <SupplierStrip
            suppliers={suppliers}
            onFilterBySupplier={(sup) => {
              setSelectedSupplier(sup);
              scrollToId('section-03');
            }}
            onEnquireSupplier={handleEnquireSupplier}
          />
          <WorldwideSourcing
            products={products}
            selectedCountry={selectedCountry}
            onSelectCountry={setSelectedCountry}
            {...sharedCardProps}
          />
          <div className="bg-gray-50/60">
            <ProductRail
              number="11"
              title="Export Products"
              subtitle="Export-ready listings showing MOQ, origin, packaging method, and export enquiry action."
              badge="Export Ready"
              tradeMode="export"
              products={exportProducts}
              {...sharedCardProps}
            />
          </div>
          <ProductRail
            number="12"
            title="Import Products"
            subtitle="Listings targeted for import sourcing with destination markets, specs, and import enquiry workflow."
            badge="Import Sourcing"
            tradeMode="import"
            products={importProducts}
            {...sharedCardProps}
          />

          {SECTOR_META.map((sec, idx) => (
            <div key={sec.key} className={idx % 2 === 0 ? 'bg-gray-50/60' : 'bg-white'}>
              <ProductRail
                number={sec.sectionNumber}
                title={sec.title}
                subtitle={sec.subtitle}
                highlights={sec.highlights}
                products={products.filter((p) => p.sectorGroup === sec.key)}
                {...sharedCardProps}
              />
            </div>
          ))}

          <AdvancedCatalog
            categories={categories}
            products={products}
            filters={filters}
            onChangeFilter={updateFilter}
            onResetFilters={resetFilters}
            uploadedFile={uploadedFile}
            onClearFile={() => setUploadedFile(null)}
            {...sharedCardProps}
          />

          <ComparisonSection
            products={products}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onClearCompare={() => setCompareIds([])}
            onQuickCompareSample={() => {
              const ids = featuredProducts.slice(0, 2).map((p) => p._id);
              setCompareIds(ids);
              flash('Loaded 2 featured demo listings for comparison');
            }}
            onRequestQuote={handleRequestQuote}
          />

          <ProductSpotlight
            products={products}
            product={spotlightProduct}
            onSelectProduct={(p) => setSpotlightId(p._id)}
            isSaved={spotlightProduct ? wishlist.includes(spotlightProduct._id) : false}
            isCompared={spotlightProduct ? compareIds.includes(spotlightProduct._id) : false}
            onToggleWishlist={toggleWishlist}
            onToggleCompare={toggleCompare}
            onRequestQuote={handleRequestQuote}
          />

          <SavedAndRecent
            products={products}
            wishlist={wishlist}
            recentIds={recentViewedIds}
            compareIds={compareIds}
            onToggleWishlist={toggleWishlist}
            onToggleCompare={toggleCompare}
            onViewDetails={handleViewDetails}
            onRequestQuote={handleRequestQuote}
            onEnquireSaved={handleEnquireSaved}
            onClearRecentViewed={() => {
              setRecentViewedIds([]);
              flash('Recently viewed history cleared');
            }}
          />

          <EnquirySections
            categories={categories}
            products={products}
            myEnquiries={myEnquiries}
            trackTarget={trackTarget}
            onSubmitted={handleEnquirySubmitted}
            onJumpToTrack={handleJumpToTrack}
          />

          <TradeCostHelper />

          <TradeAndTrustSections
            products={products}
            suppliers={suppliers}
            onJump={scrollToId}
            onRequestQuote={() => handleRequestQuote(null)}
          />

          <SmartToolsAndExtras
            products={products}
            suppliers={suppliers}
            categories={categories}
            language={language}
            onLanguageChange={setLanguage}
            currency={currency}
            onCurrencyChange={setCurrency}
            onViewDetails={handleViewDetails}
            onRequestQuote={handleRequestQuote}
          />

          <DashboardsSection
            user={user}
            categories={categories}
            products={products}
            localWishlist={wishlist}
            localEnquiries={myEnquiries}
            onOpenAuth={(mode) => setAuthMode(mode)}
            onRefreshPublicCatalog={refreshPublicCatalog}
            onToast={flash}
          />

          <SupportAndFooter
            categories={categories}
            products={products}
            onSubmitted={handleEnquirySubmitted}
            onJumpToTrack={handleJumpToTrack}
            onJump={scrollToId}
          />
        </>
      )}

      {showTray ? (
        <div className="fixed right-4 bottom-3 z-30 flex flex-wrap items-center gap-2 rounded-2xl bg-[#14143c] px-4 py-2.5 text-xs text-white shadow-xl">
          <button
            type="button"
            onClick={() => scrollToId('section-27')}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold hover:bg-white/10"
          >
            <Heart size={13} className="text-[#ff9500]" /> Wishlist ({wishlist.length})
          </button>
          <button
            type="button"
            onClick={() => scrollToId('section-20')}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold hover:bg-white/10"
          >
            <ArrowLeftRight size={13} className="text-[#ff9500]" /> Compare ({compareIds.length}/4)
          </button>
          <button
            type="button"
            onClick={() => scrollToId('section-28')}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold hover:bg-white/10"
          >
            <Clock size={13} className="text-[#ff9500]" /> Recent ({recentViewedIds.length})
          </button>
          <button
            type="button"
            onClick={() => scrollToId('section-54')}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold hover:bg-white/10"
          >
            <FileSearch size={13} className="text-[#ff9500]" /> Track ({myEnquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setShowTray(false)}
            aria-label="Hide quick tray"
            className="ml-1 rounded-full p-1 text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowTray(true)}
          className="fixed right-4 bottom-3 z-30 rounded-full bg-[#14143c] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:bg-[#1f1f58]"
        >
          Tools ({wishlist.length + compareIds.length})
        </button>
      )}

      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-[#14143c] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 size={15} className="text-emerald-400" />
          {toast}
        </div>
      )}

      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDetailProduct(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6a00]">
                  {detailProduct.category?.name}
                </span>
                <h3 className="mt-2 text-xl font-bold text-[#14143c]">{detailProduct.name}</h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  Origin: {detailProduct.origin} • HS Code: {detailProduct.hsCode || 'TBD'} •{' '}
                  <span className="inline-flex items-center gap-1">
                    <Eye size={12} /> {detailProduct.views || 0} recorded views
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 text-sm text-gray-600">{detailProduct.description}</p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-gray-50 p-4 text-xs">
                <p className="mb-2 font-bold text-[#14143c]">Technical Specifications</p>
                {Object.entries(detailProduct.specs || {}).map(([k, v]) =>
                  v ? (
                    <div key={k} className="flex justify-between gap-2 border-b border-gray-200/70 py-1 last:border-0">
                      <span className="capitalize text-gray-500">{k.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-right font-medium text-[#14143c]">{v}</span>
                    </div>
                  ) : null
                )}
              </div>

              <div className="rounded-2xl bg-gray-50 p-4 text-xs">
                <p className="mb-2 font-bold text-[#14143c]">Trade &amp; Packaging</p>
                <div className="space-y-1.5">
                  <p>
                    <span className="text-gray-500">Indicative price:</span>{' '}
                    <span className="font-semibold text-[#14143c]">
                      {formatIndicativePrice(detailProduct.indicativePrice)}
                    </span>{' '}
                    <span className="text-[10px] text-gray-400">(unconfirmed)</span>
                  </p>
                  <p>
                    <span className="text-gray-500">MOQ:</span>{' '}
                    <span className="font-semibold">{detailProduct.moq} {detailProduct.unit}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Incoterms:</span>{' '}
                    {(detailProduct.incoterms || []).join(', ') || 'On request'}
                  </p>
                  <p>
                    <span className="text-gray-500">Packing:</span>{' '}
                    {detailProduct.packaging?.type || 'Standard export packing'}
                  </p>
                  <p>
                    <span className="text-gray-500">Lead time:</span>{' '}
                    {detailProduct.availability?.leadTimeDays || 'Confirm via RFQ'}
                  </p>
                  <p className="flex items-center gap-1 pt-1 text-emerald-700">
                    <ShieldCheck size={13} /> {detailProduct.supplier?.companyName}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDetailProduct(null);
                  scrollToId('section-21');
                }}
                className="rounded-full border border-gray-300 px-5 py-2 text-xs font-semibold text-[#14143c] hover:bg-gray-50"
              >
                Open Full Specs (21–26)
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  handleRequestQuote(p);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6a00] px-6 py-2 text-xs font-semibold text-white hover:bg-[#e85d00]"
              >
                <MessageSquare size={14} /> Request Quote
              </button>
            </div>
          </div>
        </div>
      )}

      {quoteContext && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setQuoteContext(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
              <div>
                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6a00]">
                  {quoteContext.kind}
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-[#14143c]">
                  {quoteContext.initial?.productName || 'Submit Enquiry'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuoteContext(null)}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <EnquiryForm
              key={`${quoteContext.type}-${quoteContext.initial?.productId || quoteContext.initial?.supplierId || 'general'}`}
              type={quoteContext.type}
              compact
              categories={categories}
              products={products}
              initial={quoteContext.initial}
              onSubmitted={handleEnquirySubmitted}
              onTrackClick={handleJumpToTrack}
            />
          </div>
        </div>
      )}

      {authMode && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setAuthMode(null)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}