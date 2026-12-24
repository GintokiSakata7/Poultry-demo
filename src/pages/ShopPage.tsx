import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getProductEffectiveRange } from '../utils/pricingEngine';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

export function ShopPage({ presetKind }: { presetKind?: 'eggs' | 'chicken' | 'birds' }) {
  const { categorySlug } = useParams();
  const { state } = useStore();

  const enabledCategoryIds = useMemo(
    () => new Set(state.categories.filter((c) => c.enabled).map((c) => c.id)),
    [state.categories]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const effectivePreset =
    presetKind ??
    (categorySlug === 'eggs' || categorySlug === 'chicken' || categorySlug === 'birds'
      ? categorySlug
      : undefined);

  const pageMeta = useMemo(() => {
    if (effectivePreset === 'eggs') {
      return {
        eyebrow: 'Morning Nest Collection',
        title: 'Farm, Country & Specialty Eggs',
        subtitle:
          'Choose single eggs, 6-packs, dozens, 30-egg trays, or 90-egg wholesale crates with automatic bulk discounts.',
      };
    }
    if (effectivePreset === 'chicken') {
      return {
        eyebrow: 'Cleanly Dressed Poultry',
        title: 'Whole Farm Chicken, Cuts & Country Chicken',
        subtitle:
          'Prepared fresh against order in household and commercial weight packs. Select cut or weight on each card.',
      };
    }
    if (effectivePreset === 'birds') {
      return {
        eyebrow: 'Backyard & Homestead Flocks',
        title: 'Live Hens & Native Breeds',
        subtitle:
          'Healthy point-of-lay birds available through direct availability checks and ventilated farm collection.',
      };
    }
    return {
      eyebrow: 'Complete Farm Store',
      title: 'All Eggs, Poultry & Live Birds',
      subtitle:
        'Browse our live frontend catalogue. Every category, pack price, and stock status syncs instantly from Admin.',
    };
  }, [effectivePreset]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (!p.enabled) return false;
      if (!enabledCategoryIds.has(p.categoryId)) return false;

      if (effectivePreset === 'eggs' && p.productType !== 'egg') return false;
      if (effectivePreset === 'chicken' && p.productType !== 'poultry') return false;
      if (effectivePreset === 'birds' && p.productType !== 'live-bird') return false;

      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (onlyAvailable && (!p.available || p.stockUnits <= 0)) return false;

      if (q) {
        const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (
          getProductEffectiveRange(a, state.promotions).lowestPackPrice -
          getProductEffectiveRange(b, state.promotions).lowestPackPrice
        );
      }
      if (sortBy === 'price-desc') {
        return (
          getProductEffectiveRange(b, state.promotions).lowestPackPrice -
          getProductEffectiveRange(a, state.promotions).lowestPackPrice
        );
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    state.products,
    state.promotions,
    enabledCategoryIds,
    effectivePreset,
    selectedCategory,
    onlyAvailable,
    searchQuery,
    sortBy,
  ]);

  const categoryTabs = state.categories.filter(
    (c) => c.enabled && c.id !== 'bulk-supply'
  );

  return (
    <main className="pt-24 pb-24 min-h-screen bg-[#F5F2E9] text-[#22241F]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Editorial Shop Header */}
        <div className="pb-10 border-b border-[#20392D]/15 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D]">
              {pageMeta.eyebrow}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
              {pageMeta.title}
            </h1>
            <p className="text-sm sm:text-base text-[#22241F]/75 leading-relaxed">
              {pageMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All Shop', to: '/shop', active: !effectivePreset },
              { label: 'Eggs', to: '/shop/eggs', active: effectivePreset === 'eggs' },
              { label: 'Chicken', to: '/shop/chicken', active: effectivePreset === 'chicken' },
              { label: 'Live Birds', to: '/shop/birds', active: effectivePreset === 'birds' },
            ].map((nav) => (
              <Link
                key={nav.to}
                to={nav.to}
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-sm border transition-colors ${
                  nav.active
                    ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                    : 'bg-[#FAF8F2] text-[#22241F] border-[#20392D]/20 hover:border-[#20392D]'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="bg-[#EFEAD9] border border-[#20392D]/14 p-4 rounded-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Subcategory Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#D69A36] text-[#22241F] border-[#D69A36] font-semibold'
                  : 'bg-[#FAF8F2] text-[#22241F]/80 border-[#20392D]/15 hover:border-[#20392D]/40'
              }`}
            >
              All Varieties
            </button>
            {categoryTabs.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#D69A36] text-[#22241F] border-[#D69A36] font-semibold'
                    : 'bg-[#FAF8F2] text-[#22241F]/80 border-[#20392D]/15 hover:border-[#20392D]/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search, Availability & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-[#22241F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search eggs, chicken..."
                aria-label="Search products"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none px-2.5 py-2 bg-[#FAF8F2] border border-[#20392D]/15 rounded-sm">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#20392D]"
              />
              In Stock Only
            </label>

            <div className="inline-flex items-center gap-1.5 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm px-2.5 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#20392D]/70" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="text-xs bg-transparent font-medium focus:outline-none"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-[#FAF8F2] border border-[#20392D]/15 p-12 text-center rounded-sm space-y-3">
            <h2 className="font-editorial text-2xl">No matching farm items found</h2>
            <p className="text-sm text-[#22241F]/70">
              Try clearing your filters or verify that this category is enabled in the Admin Console.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setOnlyAvailable(false);
              }}
              className="px-4 py-2 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
