import type {
  BulkDiscountTier,
  CartItem,
  OrderLineItem,
  Product,
  ProductVariant,
  PromotionRule,
} from '../types/store';

export interface PricedVariantBreakdown {
  variant: ProductVariant;
  quantity: number;
  baseUnitsTotal: number;
  /** Standard catalog price per selected pack/variant before sale/promo/bulk discounts */
  packListPrice: number;
  /** Effective per-pack price after product sale price & active promotions (before bulk tier) */
  packAfterPromoPrice: number;
  /** Effective per-pack price after ALL applicable discounts including bulk tier */
  packFinalPrice: number;
  /** Per-base-unit rate (e.g. ₹ per egg, ₹ per kg, ₹ per bird) */
  unitFinalPrice: number;
  /** Standard base unit rate without discounts */
  unitListPrice: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
  appliedTier: BulkDiscountTier | null;
  nextTier: BulkDiscountTier | null;
  unitsToNextTier: number;
  appliedPromotion: PromotionRule | null;
  savingsPercent: number;
  marketBenchmarkPackTotal: number | null;
}

export interface CartPricingSummary {
  items: Array<{
    cartItem: CartItem;
    product: Product;
    breakdown: PricedVariantBreakdown;
    lineItem: OrderLineItem;
  }>;
  subtotal: number;
  discountTotal: number;
  estimatedTotal: number;
  totalItemsCount: number;
}

function isPromotionActiveToday(promo: PromotionRule, now = new Date()): boolean {
  if (!promo.enabled) return false;
  const start = promo.startDate ? new Date(promo.startDate) : null;
  const end = promo.endDate ? new Date(promo.endDate) : null;
  if (start && !Number.isNaN(start.getTime())) {
    start.setHours(0, 0, 0, 0);
    if (now < start) return false;
  }
  if (end && !Number.isNaN(end.getTime())) {
    end.setHours(23, 59, 59, 999);
    if (now > end) return false;
  }
  return true;
}

export function getApplicablePromotion(
  product: Product,
  promotions: PromotionRule[],
  now = new Date()
): PromotionRule | null {
  const active = promotions.filter((p) => {
    if (!isPromotionActiveToday(p, now)) return false;
    if (p.appliesTo === 'all') return true;
    if (p.appliesTo === 'category') return p.targetIds.includes(product.categoryId);
    if (p.appliesTo === 'products') return p.targetIds.includes(product.id);
    return false;
  });

  if (active.length === 0) return null;

  // Pick the promotion yielding the highest savings on 1 base unit
  const base = product.salePrice && product.salePrice > 0 ? product.salePrice : product.basePrice;
  let best = active[0];
  let bestSave = 0;
  for (const promo of active) {
    const save =
      promo.discountType === 'percentage'
        ? (base * promo.value) / 100
        : Math.min(base, promo.value);
    if (save >= bestSave) {
      bestSave = save;
      best = promo;
    }
  }
  return best;
}

export function getMatchingBulkTier(
  tiers: BulkDiscountTier[],
  totalBaseUnits: number
): { applied: BulkDiscountTier | null; next: BulkDiscountTier | null; unitsNeeded: number } {
  const sorted = [...tiers].sort((a, b) => a.minUnits - b.minUnits);
  let applied: BulkDiscountTier | null = null;
  for (const tier of sorted) {
    const withinMax =
      tier.maxUnits == null || tier.maxUnits === 0 || totalBaseUnits <= tier.maxUnits;
    if (totalBaseUnits >= tier.minUnits && withinMax) {
      applied = tier;
    }
  }
  // If totalBaseUnits exceeds highest finite maxUnits, fall back to highest tier whose minUnits <= totalBaseUnits
  if (!applied && sorted.length > 0) {
    for (const tier of sorted) {
      if (totalBaseUnits >= tier.minUnits) {
        applied = tier;
      }
    }
  }

  const next = sorted.find((t) => t.minUnits > totalBaseUnits) ?? null;
  const unitsNeeded = next ? Math.max(0, next.minUnits - totalBaseUnits) : 0;
  return { applied, next, unitsNeeded };
}

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatMoney(amount: number, symbol = '₹'): string {
  const rounded = roundCurrency(amount);
  const hasDecimals = Math.abs(rounded % 1) > 0.001;
  return `${symbol}${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateVariantPricing(
  product: Product,
  variant: ProductVariant,
  quantity: number,
  promotions: PromotionRule[],
  now = new Date()
): PricedVariantBreakdown {
  const safeQty = Math.max(1, quantity);
  const baseUnitsPerPack = Math.max(0.01, variant.unitMultiplier);
  const baseUnitsTotal = roundCurrency(baseUnitsPerPack * safeQty);

  // List price for 1 pack before discounts
  const packListPrice =
    variant.priceOverride != null && variant.priceOverride > 0
      ? variant.priceOverride
      : roundCurrency(product.basePrice * baseUnitsPerPack);

  const unitListPrice = roundCurrency(packListPrice / baseUnitsPerPack);

  // Apply product-level sale price if configured (proportionally if variant uses priceOverride)
  let packAfterSale = packListPrice;
  if (product.salePrice != null && product.salePrice > 0 && product.salePrice < product.basePrice) {
    const ratio = product.salePrice / product.basePrice;
    packAfterSale =
      variant.priceOverride != null && variant.priceOverride > 0
        ? roundCurrency(variant.priceOverride * ratio)
        : roundCurrency(product.salePrice * baseUnitsPerPack);
  }

  // Apply active store/category/product promotion
  const appliedPromotion = getApplicablePromotion(product, promotions, now);
  let packAfterPromoPrice = packAfterSale;
  if (appliedPromotion) {
    if (appliedPromotion.discountType === 'percentage') {
      packAfterPromoPrice = roundCurrency(packAfterSale * (1 - appliedPromotion.value / 100));
    } else {
      packAfterPromoPrice = Math.max(0, roundCurrency(packAfterSale - appliedPromotion.value));
    }
  }

  // Apply bulk discount tier based on total base units in line
  const { applied: appliedTier, next: nextTier, unitsNeeded } = getMatchingBulkTier(
    product.discountTiers,
    baseUnitsTotal
  );

  let packFinalPrice = packAfterPromoPrice;
  if (appliedTier) {
    if (appliedTier.discountType === 'percentage') {
      packFinalPrice = roundCurrency(packAfterPromoPrice * (1 - appliedTier.discountValue / 100));
    } else {
      const tierPackDeduction = appliedTier.discountValue * baseUnitsPerPack;
      packFinalPrice = Math.max(0, roundCurrency(packAfterPromoPrice - tierPackDeduction));
    }
  }

  const lineSubtotal = roundCurrency(packListPrice * safeQty);
  const lineTotal = roundCurrency(packFinalPrice * safeQty);
  const lineDiscount = Math.max(0, roundCurrency(lineSubtotal - lineTotal));
  const unitFinalPrice = roundCurrency(packFinalPrice / baseUnitsPerPack);
  const savingsPercent =
    lineSubtotal > 0 ? Math.round(((lineSubtotal - lineTotal) / lineSubtotal) * 100) : 0;

  const marketBenchmarkPackTotal =
    product.marketReferencePrice != null && product.marketReferencePrice > 0
      ? roundCurrency(product.marketReferencePrice * baseUnitsPerPack * safeQty)
      : null;

  return {
    variant,
    quantity: safeQty,
    baseUnitsTotal,
    packListPrice,
    packAfterPromoPrice,
    packFinalPrice,
    unitFinalPrice,
    unitListPrice,
    lineSubtotal,
    lineDiscount,
    lineTotal,
    appliedTier,
    nextTier,
    unitsToNextTier: unitsNeeded,
    appliedPromotion,
    savingsPercent,
    marketBenchmarkPackTotal,
  };
}

export function calculateCartSummary(
  cartItems: CartItem[],
  products: Product[],
  promotions: PromotionRule[],
  now = new Date()
): CartPricingSummary {
  const entries: CartPricingSummary['items'] = [];
  let subtotal = 0;
  let discountTotal = 0;
  let estimatedTotal = 0;
  let totalItemsCount = 0;

  for (const cartItem of cartItems) {
    const product = products.find((p) => p.id === cartItem.productId && p.enabled);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === cartItem.variantId && v.enabled) ??
      product.variants.find((v) => v.enabled);
    if (!variant) continue;

    const breakdown = calculateVariantPricing(
      product,
      variant,
      cartItem.quantity,
      promotions,
      now
    );

    const lineItem: OrderLineItem = {
      productId: product.id,
      productName: product.name,
      variantLabel: variant.label,
      quantity: cartItem.quantity,
      baseUnitsTotal: breakdown.baseUnitsTotal,
      unitPriceOriginal: breakdown.packListPrice,
      unitPriceFinal: breakdown.packFinalPrice,
      lineSubtotal: breakdown.lineSubtotal,
      lineDiscount: breakdown.lineDiscount,
      lineTotal: breakdown.lineTotal,
    };

    entries.push({ cartItem, product, breakdown, lineItem });
    subtotal = roundCurrency(subtotal + breakdown.lineSubtotal);
    discountTotal = roundCurrency(discountTotal + breakdown.lineDiscount);
    estimatedTotal = roundCurrency(estimatedTotal + breakdown.lineTotal);
    totalItemsCount += cartItem.quantity;
  }

  return {
    items: entries,
    subtotal,
    discountTotal,
    estimatedTotal,
    totalItemsCount,
  };
}

export function getProductEffectiveRange(
  product: Product,
  promotions: PromotionRule[]
): { lowestPackPrice: number; lowestUnitPrice: number; hasDiscount: boolean } {
  const activeVariants = product.variants.filter((v) => v.enabled);
  if (activeVariants.length === 0) {
    return {
      lowestPackPrice: product.basePrice,
      lowestUnitPrice: product.basePrice,
      hasDiscount: false,
    };
  }

  let lowestPack = Infinity;
  let lowestUnit = Infinity;
  let hasDiscount = false;

  for (const v of activeVariants) {
    const res = calculateVariantPricing(product, v, 1, promotions);
    if (res.packFinalPrice < lowestPack) lowestPack = res.packFinalPrice;
    if (res.unitFinalPrice < lowestUnit) lowestUnit = res.unitFinalPrice;
    if (res.lineDiscount > 0) hasDiscount = true;
  }

  return {
    lowestPackPrice: Number.isFinite(lowestPack) ? lowestPack : product.basePrice,
    lowestUnitPrice: Number.isFinite(lowestUnit) ? lowestUnit : product.basePrice,
    hasDiscount,
  };
}
