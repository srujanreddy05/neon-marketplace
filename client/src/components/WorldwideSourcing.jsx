import { Globe, MapPin } from 'lucide-react';
import SectionHeader from './SectionHeader';
import ProductCard from './ProductCard';

export default function WorldwideSourcing({
  products,
  selectedCountry,
  onSelectCountry,
  wishlist,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onRequestQuote,
}) {
  const counts = products.reduce((acc, p) => {
    acc[p.origin] = (acc[p.origin] || 0) + 1;
    return acc;
  }, {});
  const countries = Object.keys(counts).sort();
  const visible = selectedCountry
    ? products.filter((p) => p.origin === selectedCountry)
    : products.slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
      <SectionHeader
        number="10"
        title="Worldwide Product Sourcing"
        subtitle="Browse approved demo products by country of origin and review export destination coverage."
        badge={`${countries.length} Sourcing Countries`}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSelectCountry('')}
          className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
            selectedCountry === ''
              ? 'border-[#ff6a00] bg-[#ff6a00] text-white'
              : 'border-gray-200 bg-white text-[#14143c] hover:border-orange-300'
          }`}
        >
          <Globe size={13} /> All Countries ({products.length})
        </button>

        {countries.map((country) => (
          <button
            key={country}
            type="button"
            onClick={() => onSelectCountry(selectedCountry === country ? '' : country)}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              selectedCountry === country
                ? 'border-[#14143c] bg-[#14143c] text-white'
                : 'border-gray-200 bg-white text-[#14143c] hover:border-orange-300'
            }`}
          >
            <MapPin size={13} /> {country} ({counts[country]})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((product) => (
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
    </section>
  );
}