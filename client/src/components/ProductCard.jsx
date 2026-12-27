import {
  Factory,
  Cpu,
  Wheat,
  Apple,
  Stethoscope,
  Car,
  FlaskConical,
  Layers,
  Shirt,
  Armchair,
  Building2,
  Package,
  ShoppingBag,
  Sun,
  HardHat,
  Ship,
  MapPin,
  ShieldCheck,
  Eye,
  Heart,
  ArrowLeftRight,
  Clock,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';
import { formatIndicativePrice } from '../lib/api';

const CATEGORY_ICONS = {
  'machinery-tools-industrial-equipment': Factory,
  'electronics-electrical-equipment': Cpu,
  'agriculture-agricultural-commodities': Wheat,
  'food-fruits-beverages': Apple,
  'medical-healthcare-pharmaceuticals': Stethoscope,
  'automobiles-automotive-components': Car,
  'chemicals-petrochemical-products': FlaskConical,
  'metals-minerals-raw-materials': Layers,
  'textiles-apparel-garments': Shirt,
  'furniture-home-interior-products': Armchair,
  'construction-building-materials': Building2,
  'packaging-paper-products': Package,
  'consumer-goods-general-merchandise': ShoppingBag,
  'renewable-energy-power-equipment': Sun,
  'safety-protective-equipment': HardHat,
  'marine-shipping-logistics-equipment': Ship,
};

const TRADE_BADGE = {
  export: 'Export',
  import: 'Import',
  both: 'Export & Import',
};

const STOCK_STYLE = {
  'in-stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'made-to-order': 'bg-amber-50 text-amber-700 border-amber-200',
  'out-of-stock': 'bg-gray-100 text-gray-600 border-gray-200',
};

export default function ProductCard({
  product,
  isSaved,
  isCompared,
  showTrendingBadge,
  tradeMode,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onRequestQuote,
}) {
  const Icon = CATEGORY_ICONS[product.category?.slug] || Package;
  const activityScore = (product.views || 0) + (product.enquiriesCount || 0) * 3;
  const availStatus = product.availability?.status || 'made-to-order';
  const availLabel = availStatus.replaceAll('-', ' ');

  const quoteLabel =
    tradeMode === 'export'
      ? 'Export Enquiry'
      : tradeMode === 'import'
        ? 'Import Enquiry'
        : 'Request Quote';

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
      {/* Visual header (honest placeholder preview until real photos are uploaded) */}
      <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 border-b border-gray-100">
        <div className="flex flex-col items-center gap-1.5 text-[#ff6a00]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-orange-100">
            <Icon size={28} strokeWidth={1.75} />
          </div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            HS {product.hsCode || 'TBD'} • Preview
          </span>
        </div>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#14143c] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {TRADE_BADGE[product.tradeType] || 'B2B'}
          </span>
          {product.isDemo && (
            <span className="rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-medium text-gray-600 ring-1 ring-gray-200">
              Demo
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(product._id)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            title={isSaved ? 'Saved in wishlist' : 'Save to wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white transition ${
              isSaved
                ? 'border-orange-500 text-[#ff6a00]'
                : 'border-gray-200 text-gray-500 hover:border-orange-300 hover:text-[#ff6a00]'
            }`}
          >
            <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(product._id)}
            aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
            title={isCompared ? 'Selected for comparison' : 'Compare product'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white transition ${
              isCompared
                ? 'border-[#14143c] bg-[#14143c] text-white'
                : 'border-gray-200 text-gray-500 hover:border-[#14143c] hover:text-[#14143c]'
            }`}
          >
            <ArrowLeftRight size={14} />
          </button>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
          <span className="truncate font-medium text-[#ff6a00]">
            {product.subcategory || product.category?.name}
          </span>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${STOCK_STYLE[availStatus]}`}>
            {availLabel}
          </span>
        </div>

        <h3 className="mt-1.5 min-h-[2.75rem] line-clamp-2 text-base font-bold text-[#14143c]">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
          {product.shortDescription}
        </p>

        {/* Key specs / packaging context */}
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-gray-50 p-2.5 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-gray-400">
              Indicative Price
            </span>
            <span className="font-semibold text-[#14143c]">
              {formatIndicativePrice(product.indicativePrice)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-gray-400">
              MOQ
            </span>
            <span className="font-semibold text-[#14143c]">
              {product.moq} {product.unit}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-gray-400">
              Origin
            </span>
            <span className="flex items-center gap-1 font-medium text-gray-700">
              <MapPin size={12} className="text-[#ff6a00]" />
              {product.origin}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-gray-400">
              Lead Time
            </span>
            <span className="flex items-center gap-1 font-medium text-gray-700">
              <Clock size={12} className="text-gray-400" />
              {product.availability?.leadTimeDays || 'On enquiry'}
            </span>
          </div>
        </div>

        {/* Mode-specific extra trade note for Sections 11 & 12 */}
        {tradeMode === 'export' && (
          <p className="mt-2.5 text-[11px] text-gray-500">
            <span className="font-semibold text-gray-700">Packing:</span>{' '}
            {product.packaging?.type || 'Standard export packing'}
          </p>
        )}
        {tradeMode === 'import' && (
          <p className="mt-2.5 text-[11px] text-gray-500">
            <span className="font-semibold text-gray-700">Markets:</span>{' '}
            {(product.destinationMarkets || []).join(', ') || 'Global'}
          </p>
        )}

        {/* Supplier + honest activity counter */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-[11px] text-gray-500">
          <span className="flex min-w-0 items-center gap-1 truncate">
            <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
            <span className="truncate font-medium text-gray-700">
              {product.supplier?.companyName || 'Verified Supplier'}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2 text-gray-500" title="Real recorded views and enquiries">
            {showTrendingBadge && activityScore > 0 && (
              <span className="flex items-center gap-0.5 rounded bg-orange-50 px-1.5 py-0.5 font-semibold text-[#ff6a00]">
                <TrendingUp size={11} /> Active
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye size={12} /> {product.views || 0}
            </span>
          </span>
        </div>

        <p className="mt-1 text-[10px] text-gray-400">
          Indicative estimate only — not a confirmed quotation.
        </p>

        {/* Actions */}
        <div className="mt-auto pt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#14143c] transition hover:border-[#14143c] hover:bg-gray-50"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={() => onRequestQuote(product, tradeMode)}
            className="flex items-center justify-center gap-1 rounded-lg bg-[#ff6a00] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#e85d00]"
          >
            <MessageSquare size={12} />
            {quoteLabel}
          </button>
        </div>
      </div>
    </article>
  );
}