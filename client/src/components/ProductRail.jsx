import SectionHeader from './SectionHeader';
import ProductCard from './ProductCard';

export default function ProductRail({
  number,
  anchorId,
  title,
  subtitle,
  badge,
  action,
  products,
  emptyMessage = 'No approved listings match this section yet.',
  wishlist,
  compareIds,
  showTrendingBadge,
  tradeMode,
  highlights,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onRequestQuote,
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-10">
      <SectionHeader
        number={number}
        anchorId={anchorId}
        title={title}
        subtitle={subtitle}
        badge={badge}
        action={action}
      />

      {highlights && highlights.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {highlights.map((item) => (
            <span
              key={item}
              className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700"
            >
              {item}
            </span>
          ))}
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isSaved={wishlist.includes(product._id)}
              isCompared={compareIds.includes(product._id)}
              showTrendingBadge={showTrendingBadge}
              tradeMode={tradeMode}
              onToggleWishlist={onToggleWishlist}
              onToggleCompare={onToggleCompare}
              onViewDetails={onViewDetails}
              onRequestQuote={onRequestQuote}
            />
          ))}
        </div>
      )}
    </section>
  );
}