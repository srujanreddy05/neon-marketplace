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
} from 'lucide-react';
import SectionHeader from './SectionHeader';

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

export default function CategoryGrid({
  categories,
  productCounts,
  selectedSlug,
  onSelectCategory,
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-10">
      <SectionHeader
        number="03"
        anchorId="categories"
        title="Product Categories"
        subtitle="Explore all 16 international export and import categories. Select a category to filter approved demo listings below."
        badge={`${categories.length} Categories`}
        action={
          selectedSlug && (
            <button
              type="button"
              onClick={() => onSelectCategory('')}
              className="rounded-full border border-orange-300 bg-orange-50 px-4 py-1.5 text-xs font-semibold text-[#ff6a00] hover:bg-orange-100"
            >
              Clear Filter
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.slug] || Package;
          const active = selectedSlug === cat.slug;
          const count = productCounts[cat.slug] || 0;
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelectCategory(active ? '' : cat.slug)}
              className={`group flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#ff6a00] bg-orange-50/70 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/30'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? 'bg-[#ff6a00] text-white'
                    : 'bg-orange-50 text-[#ff6a00] group-hover:bg-[#ff6a00] group-hover:text-white'
                }`}
              >
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-snug text-[#14143c]">
                  {cat.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {count} approved {count === 1 ? 'listing' : 'listings'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}