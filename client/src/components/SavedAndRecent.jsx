import { Heart, Clock, MessageSquare, Trash2 } from 'lucide-react';
import SectionHeader from './SectionHeader';
import ProductCard from './ProductCard';

export default function SavedAndRecent({
  products,
  wishlist,
  recentIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onRequestQuote,
  onEnquireSaved,
  onClearRecentViewed,
}) {
  const savedProducts = wishlist
    .map((id) => products.find((p) => p._id === id))
    .filter(Boolean);

  const recentProducts = recentIds
    .map((id) => products.find((p) => p._id === id))
    .filter(Boolean);

  const shared = {
    wishlist,
    compareIds,
    onToggleWishlist,
    onToggleCompare,
    onViewDetails,
    onRequestQuote,
  };

  return (
    <>
      {/* Section 27: Wishlist */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <SectionHeader
          number="27"
          title="Product Wishlist"
          subtitle="Save products across your browser session and submit enquiries for your shortlisted items."
          badge={`${savedProducts.length} Saved`}
          action={
            savedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => onEnquireSaved(savedProducts)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6a00] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e85d00]"
              >
                <MessageSquare size={14} /> Enquire for Saved Products ({savedProducts.length})
              </button>
            )
          }
        />

        {savedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
            <Heart size={26} className="mx-auto text-gray-400" />
            <p className="mt-2 text-sm font-semibold text-[#14143c]">Your wishlist is empty.</p>
            <p className="mt-1 text-xs text-gray-500">
              Click the heart icon on any product card to save it here for bulk enquiry.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((p) => (
              <ProductCard key={p._id} product={p} {...shared} />
            ))}
          </div>
        )}
      </section>

      {/* Section 28: Recently Viewed */}
      <section className="bg-gray-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-10">
          <SectionHeader
            number="28"
            title="Recently Viewed Products"
            subtitle="Quickly revisit products you opened during this or earlier sessions."
            badge={`${recentProducts.length} Viewed`}
            action={
              recentProducts.length > 0 && (
                <button
                  type="button"
                  onClick={onClearRecentViewed}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-600"
                >
                  <Trash2 size={13} /> Clear History
                </button>
              )
            }
          />

          {recentProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
              <Clock size={26} className="mx-auto text-gray-400" />
              <p className="mt-2 text-sm font-semibold text-[#14143c]">No products viewed yet.</p>
              <p className="mt-1 text-xs text-gray-500">
                Open &ldquo;View Details&rdquo; on any product to build your browsing trail.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recentProducts.map((p) => (
                <ProductCard key={p._id} product={p} {...shared} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}