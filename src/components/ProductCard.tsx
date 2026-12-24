import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { calculateVariantPricing } from '../utils/pricingEngine';

export function ProductCard({ product }: { product: Product }) {
  const { state, addToCart, formatPrice } = useStore();
  const enabledVariants = product.variants.filter((v) => v.enabled);
  const defaultVariant =
    enabledVariants.find((v) => v.unitMultiplier === 12) ??
    enabledVariants.find((v) => v.unitMultiplier === 6) ??
    enabledVariants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id ?? ''
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    enabledVariants.find((v) => v.id === selectedVariantId) ?? enabledVariants[0];

  const pricing = selectedVariant
    ? calculateVariantPricing(product, selectedVariant, 1, state.promotions)
    : null;

  const isLowStock =
    product.available && product.stockUnits > 0 && product.stockUnits <= product.lowStockThreshold;
  const isOutOfStock = !product.available || product.stockUnits <= 0;

  const handleQuickAdd = () => {
    if (!selectedVariant || isOutOfStock || product.enquiryOnly) return;
    addToCart(product.id, selectedVariant.id, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <article className="group flex flex-col bg-[#FAF8F2] border border-[#20392D]/14 hover:border-[#20392D]/35 transition-colors rounded-sm overflow-hidden">
      {/* Editorial Product Photography Frame */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#EAE4D3]"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover photo-warm group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />

        {/* Status Indicator Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.enquiryOnly ? (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#20392D] text-[#F5F2E9] rounded-sm">
              Farm Enquiry
            </span>
          ) : isOutOfStock ? (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#22241F]/85 text-[#F5F2E9] rounded-sm">
              Temporarily Out
            </span>
          ) : isLowStock ? (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#D69A36] text-[#22241F] rounded-sm">
              Limited Daily Batch
            </span>
          ) : null}

          {pricing && pricing.lineDiscount > 0 && !isOutOfStock && (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#F5F2E9] text-[#20392D] border border-[#20392D]/15 rounded-sm">
              Save {pricing.savingsPercent}%
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[#20392D]/65">
              {product.sku}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                isOutOfStock
                  ? 'text-rose-700'
                  : isLowStock
                    ? 'text-amber-800'
                    : 'text-[#20392D]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOutOfStock
                    ? 'bg-rose-600'
                    : isLowStock
                      ? 'bg-[#D69A36]'
                      : 'bg-emerald-600'
                }`}
              />
              {isOutOfStock ? 'Restocking' : isLowStock ? 'Low Stock' : 'Fresh Stock'}
            </span>
          </div>

          <Link to={`/product/${product.slug}`}>
            <h3 className="font-editorial text-xl font-medium text-[#22241F] group-hover:text-[#20392D] transition-colors leading-snug mb-1.5">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-[#22241F]/72 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        {/* Inline Variant Chips */}
        {enabledVariants.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[#20392D]/10">
            <div className="flex flex-wrap gap-1.5">
              {enabledVariants.slice(0, 4).map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-sm border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                        : 'bg-[#F5F2E9] text-[#22241F]/80 border-[#20392D]/18 hover:border-[#20392D]/45'
                    }`}
                  >
                    {v.label.replace(' Pack', '').replace(' Tray', '').replace(' Bulk Crate', ' Crate')}
                  </button>
                );
              })}
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                {pricing ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-[#22241F] tabular-nums">
                        {formatPrice(pricing.packFinalPrice)}
                      </span>
                      {pricing.lineDiscount > 0 && (
                        <span className="text-xs line-through text-[#22241F]/45 tabular-nums">
                          {formatPrice(pricing.packListPrice)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#22241F]/60 tabular-nums">
                      {formatPrice(pricing.unitFinalPrice)} / {product.baseUnitLabel} · Demo rate
                    </p>
                  </>
                ) : null}
              </div>

              {product.enquiryOnly ? (
                <Link
                  to={`/product/${product.slug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
                >
                  Enquire
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleQuickAdd}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#D69A36] hover:bg-[#E1A846] disabled:bg-[#22241F]/15 disabled:text-[#22241F]/40 text-[#22241F] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
