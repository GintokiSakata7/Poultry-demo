import { Fragment, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { BulkDiscountTier, Product } from '../../types/store';
import { calculateVariantPricing, getProductEffectiveRange } from '../../utils/pricingEngine';

export function AdminPricingTab() {
  const { state, upsertProduct, formatPrice } = useStore();
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    state.products[0]?.id ?? null
  );

  const updateProductField = (product: Product, patch: Partial<Product>) => {
    upsertProduct({ ...product, ...patch });
  };

  const updatePackPrice = (product: Product, variantId: string, priceStr: string) => {
    const val = priceStr === '' ? undefined : Math.max(0, Number(priceStr));
    upsertProduct({
      ...product,
      variants: product.variants.map((v) =>
        v.id === variantId ? { ...v, priceOverride: val } : v
      ),
    });
  };

  const updateTier = (
    product: Product,
    tierId: string,
    patch: Partial<BulkDiscountTier>
  ) => {
    upsertProduct({
      ...product,
      discountTiers: product.discountTiers.map((t) =>
        t.id === tierId ? { ...t, ...patch } : t
      ),
    });
  };

  const addTier = (product: Product) => {
    const lastMax =
      product.discountTiers.length > 0
        ? Math.max(...product.discountTiers.map((t) => t.minUnits)) + 30
        : 30;
    upsertProduct({
      ...product,
      discountTiers: [
        ...product.discountTiers,
        {
          id: `tier_${Date.now()}`,
          label: `Bulk Tier (${lastMax}+)`,
          minUnits: lastMax,
          maxUnits: null,
          discountType: 'percentage',
          discountValue: 10,
        },
      ],
    });
  };

  const removeTier = (product: Product, tierId: string) => {
    upsertProduct({
      ...product,
      discountTiers: product.discountTiers.filter((t) => t.id !== tierId),
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#20392D]/15 p-4 rounded-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#22241F]">
            Live Price &amp; Bulk Tier Board ({state.settings.currencyCode})
          </h3>
          <p className="text-xs text-[#22241F]/65">
            Update base unit rates, dozen/tray/crate prices, kg/bird pricing, manual market benchmarks, or bulk discount tiers. Every edit updates the storefront &amp; cart immediately.
          </p>
        </div>
        <span className="text-[11px] font-mono-code bg-[#F5F2E9] border border-[#20392D]/15 px-2.5 py-1 rounded-sm">
          Unified Pricing Engine Active
        </span>
      </div>

      <div className="bg-white border border-[#20392D]/15 rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF8F2] border-b border-[#20392D]/12 text-[11px] uppercase tracking-[0.12em] text-[#22241F]/65">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-3 font-semibold">Unit</th>
                <th className="py-3 px-3 font-semibold text-right">Standard Rate</th>
                <th className="py-3 px-3 font-semibold text-right">Sale Rate</th>
                <th className="py-3 px-3 font-semibold text-right">Market Ref (Manual)</th>
                <th className="py-3 px-3 font-semibold text-right">Effective Unit</th>
                <th className="py-3 px-3 font-semibold text-right">Bulk Best Rate</th>
                <th className="py-3 px-3 font-semibold text-right">Stock</th>
                <th className="py-3 px-4 font-semibold text-right">Packs &amp; Tiers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#20392D]/10">
              {state.products.map((product) => {
                const isExpanded = expandedProductId === product.id;
                const range = getProductEffectiveRange(product, state.promotions);

                // Compute top bulk rate on highest pack/tier
                const highestVar =
                  product.variants.filter((v) => v.enabled).slice(-1)[0] ?? product.variants[0];
                const highestTierMin =
                  product.discountTiers.length > 0
                    ? Math.max(...product.discountTiers.map((t) => t.minUnits))
                    : 1;
                const bulkPreviewQty = highestVar
                  ? Math.max(1, Math.ceil(highestTierMin / highestVar.unitMultiplier))
                  : 1;
                const bulkBreakdown = highestVar
                  ? calculateVariantPricing(product, highestVar, bulkPreviewQty, state.promotions)
                  : null;

                return (
                  <Fragment key={product.id}>
                    <tr className="hover:bg-[#FAF8F2]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#22241F] text-sm">{product.name}</p>
                        <p className="font-mono-code text-[10px] text-[#22241F]/55">
                          {product.sku} · {product.enabled ? 'Active' : 'Hidden'}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono-code">{product.baseUnitLabel}</td>
                      <td className="py-3 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          aria-label={`Standard price for ${product.name}`}
                          value={product.basePrice}
                          onChange={(e) =>
                            updateProductField(product, {
                              basePrice: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-20 text-right px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm font-semibold tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          placeholder="—"
                          aria-label={`Sale price for ${product.name}`}
                          value={product.salePrice ?? ''}
                          onChange={(e) =>
                            updateProductField(product, {
                              salePrice: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-20 text-right px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          placeholder="—"
                          aria-label={`Manual market reference for ${product.name}`}
                          value={product.marketReferencePrice ?? ''}
                          onChange={(e) =>
                            updateProductField(product, {
                              marketReferencePrice:
                                e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-20 text-right px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-3 text-right font-bold tabular-nums text-[#20392D]">
                        {formatPrice(range.lowestUnitPrice)}/{product.baseUnitLabel}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums text-[#8E6114]">
                        {bulkBreakdown
                          ? `${formatPrice(bulkBreakdown.unitFinalPrice)}/${product.baseUnitLabel}`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-code tabular-nums">
                        {product.stockUnits}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProductId(isExpanded ? null : product.id)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#20392D]/20 rounded-sm hover:bg-[#EFEAD9] font-medium cursor-pointer"
                        >
                          Configure
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr key={`${product.id}-drawer`} className="bg-[#FAF8F2]">
                        <td colSpan={9} className="p-5 border-b border-[#20392D]/15">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Pack / Dozen / Tray / Crate Pricing */}
                            <div className="bg-white border border-[#20392D]/12 p-4 rounded-sm space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-xs uppercase tracking-[0.12em] text-[#20392D]">
                                  Pack, Tray, Crate &amp; Weight Rates
                                </h4>
                                <label className="text-[11px] flex items-center gap-1.5">
                                  Min Qty:
                                  <input
                                    type="number"
                                    min={1}
                                    value={product.minimumOrderQty}
                                    onChange={(e) =>
                                      updateProductField(product, {
                                        minimumOrderQty: Math.max(1, Number(e.target.value) || 1),
                                      })
                                    }
                                    className="w-14 px-1.5 py-0.5 border border-[#20392D]/20 rounded-sm tabular-nums"
                                  />
                                </label>
                              </div>
                              <div className="space-y-2">
                                {product.variants.map((v) => {
                                  const live = calculateVariantPricing(
                                    product,
                                    v,
                                    1,
                                    state.promotions
                                  );
                                  return (
                                    <div
                                      key={v.id}
                                      className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#20392D]/8 last:border-0"
                                    >
                                      <div>
                                        <span className="font-medium text-[#22241F]">
                                          {v.label}
                                        </span>
                                        <span className="text-[#22241F]/55 ml-1.5">
                                          ({v.unitMultiplier} {product.baseUnitLabel}s)
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="number"
                                          min={0}
                                          step="0.5"
                                          placeholder={`Auto (${formatPrice(
                                            product.basePrice * v.unitMultiplier
                                          )})`}
                                          value={v.priceOverride ?? ''}
                                          onChange={(e) =>
                                            updatePackPrice(product, v.id, e.target.value)
                                          }
                                          className="w-28 text-right px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                                        />
                                        <span className="w-20 text-right font-semibold text-[#20392D] tabular-nums">
                                          Eff: {formatPrice(live.packFinalPrice)}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Bulk Quantity Discount Tiers */}
                            <div className="bg-white border border-[#20392D]/12 p-4 rounded-sm space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-xs uppercase tracking-[0.12em] text-[#20392D]">
                                  Quantity Bulk Discount Tiers
                                </h4>
                                <button
                                  type="button"
                                  onClick={() => addTier(product)}
                                  className="inline-flex items-center gap-1 px-2 py-1 bg-[#20392D] text-[#F5F2E9] text-[11px] rounded-sm cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" /> Add Tier
                                </button>
                              </div>
                              <div className="space-y-2">
                                {product.discountTiers.map((tier) => (
                                  <div
                                    key={tier.id}
                                    className="grid grid-cols-12 gap-1.5 items-center text-xs"
                                  >
                                    <input
                                      type="text"
                                      value={tier.label}
                                      onChange={(e) =>
                                        updateTier(product, tier.id, { label: e.target.value })
                                      }
                                      className="col-span-4 px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
                                    />
                                    <input
                                      type="number"
                                      min={1}
                                      value={tier.minUnits}
                                      onChange={(e) =>
                                        updateTier(product, tier.id, {
                                          minUnits: Number(e.target.value) || 1,
                                        })
                                      }
                                      title="Min base units"
                                      className="col-span-2 px-1.5 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                                    />
                                    <select
                                      value={tier.discountType}
                                      onChange={(e) =>
                                        updateTier(product, tier.id, {
                                          discountType: e.target.value as
                                            | 'percentage'
                                            | 'fixed_per_unit',
                                        })
                                      }
                                      className="col-span-3 px-1.5 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
                                    >
                                      <option value="percentage">% Off</option>
                                      <option value="fixed_per_unit">Fixed/Unit</option>
                                    </select>
                                    <input
                                      type="number"
                                      min={0}
                                      step="0.5"
                                      value={tier.discountValue}
                                      onChange={(e) =>
                                        updateTier(product, tier.id, {
                                          discountValue: Number(e.target.value) || 0,
                                        })
                                      }
                                      className="col-span-2 px-1.5 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeTier(product, tier.id)}
                                      className="col-span-1 text-rose-700 flex justify-center cursor-pointer"
                                      title="Remove tier"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
