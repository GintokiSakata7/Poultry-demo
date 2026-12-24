import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateVariantPricing } from '../utils/pricingEngine';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { state, addToCart, formatPrice, submitDemoOrder, buildWhatsAppOrderUrl } = useStore();

  const product = state.products.find((p) => p.slug === slug && p.enabled);

  const enabledVariants = product?.variants.filter((v) => v.enabled) ?? [];
  const defaultVar =
    enabledVariants.find((v) => v.unitMultiplier === 12) ??
    enabledVariants.find((v) => v.unitMultiplier === 6) ??
    enabledVariants[0];

  const [selectionState, setSelectionState] = useState<{
    productId: string;
    variantId: string;
    quantity: number;
    imageIdx: number;
  }>({
    productId: product?.id ?? '',
    variantId: defaultVar?.id ?? '',
    quantity: 1,
    imageIdx: 0,
  });

  const selectedVariantId =
    selectionState.productId === (product?.id ?? '')
      ? selectionState.variantId
      : defaultVar?.id ?? '';
  const quantity =
    selectionState.productId === (product?.id ?? '')
      ? selectionState.quantity
      : Math.max(
          1,
          product && product.minimumOrderQty > 1 && defaultVar?.unitMultiplier === 1
            ? product.minimumOrderQty
            : 1
        );
  const activeImageIdx =
    selectionState.productId === (product?.id ?? '') ? selectionState.imageIdx : 0;

  const setSelectedVariantId = (variantId: string) =>
    setSelectionState((prev) => ({
      ...prev,
      productId: product?.id ?? '',
      variantId,
      quantity: prev.productId === (product?.id ?? '') ? prev.quantity : quantity,
      imageIdx: prev.productId === (product?.id ?? '') ? prev.imageIdx : 0,
    }));

  const setQuantity = (nextQty: number) =>
    setSelectionState((prev) => ({
      ...prev,
      productId: product?.id ?? '',
      variantId: prev.productId === (product?.id ?? '') ? prev.variantId : defaultVar?.id ?? '',
      quantity: nextQty,
      imageIdx: prev.productId === (product?.id ?? '') ? prev.imageIdx : 0,
    }));

  const setActiveImageIdx = (imageIdx: number) =>
    setSelectionState((prev) => ({
      ...prev,
      productId: product?.id ?? '',
      variantId: prev.productId === (product?.id ?? '') ? prev.variantId : defaultVar?.id ?? '',
      quantity: prev.productId === (product?.id ?? '') ? prev.quantity : quantity,
      imageIdx,
    }));

  const [added, setAdded] = useState(false);

  // Live bird enquiry state
  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [enquiryResult, setEnquiryResult] = useState<{ orderNumber: string; waUrl: string } | null>(
    null
  );

  if (!product) {
    return (
      <main className="pt-28 pb-24 px-5 sm:px-8 min-h-screen bg-[#F5F2E9] text-[#22241F]">
        <div className="max-w-xl mx-auto text-center space-y-4">
          <h1 className="font-editorial text-3xl">Product unavailable or hidden</h1>
          <p className="text-sm text-[#22241F]/70">
            This item may have been disabled in the Admin Console or the URL does not match a current listing.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Shop
          </Link>
        </div>
      </main>
    );
  }

  const selectedVariant =
    enabledVariants.find((v) => v.id === selectedVariantId) ?? enabledVariants[0];

  const pricing = selectedVariant
    ? calculateVariantPricing(product, selectedVariant, quantity, state.promotions)
    : null;

  const minPackQty =
    selectedVariant && selectedVariant.unitMultiplier < product.minimumOrderQty
      ? Math.ceil(product.minimumOrderQty / selectedVariant.unitMultiplier)
      : 1;

  const effectiveQty = Math.max(minPackQty, quantity);
  const livePricing = selectedVariant
    ? calculateVariantPricing(product, selectedVariant, effectiveQty, state.promotions)
    : pricing;

  const isOutOfStock = !product.available || product.stockUnits <= 0;
  const isLowStock =
    product.available && product.stockUnits > 0 && product.stockUnits <= product.lowStockThreshold;

  const handleAdd = () => {
    if (!selectedVariant || isOutOfStock || product.enquiryOnly) return;
    addToCart(product.id, selectedVariant.id, effectiveQty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const handleLiveBirdEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant || !livePricing || !enquiryName.trim() || !enquiryPhone.trim()) return;
    const order = submitDemoOrder({
      type: 'live-bird-enquiry',
      customerName: enquiryName.trim(),
      phone: enquiryPhone.trim(),
      address: 'Farm Collection / Local Van Enquiry',
      pinCode: 'ENQUIRY',
      fulfillmentMethod: 'pickup',
      notes: enquiryNotes.trim() || `Enquiring about ${product.name}`,
      items: [
        {
          productId: product.id,
          productName: product.name,
          variantLabel: selectedVariant.label,
          quantity: effectiveQty,
          baseUnitsTotal: livePricing.baseUnitsTotal,
          unitPriceOriginal: livePricing.packListPrice,
          unitPriceFinal: livePricing.packFinalPrice,
          lineSubtotal: livePricing.lineSubtotal,
          lineDiscount: livePricing.lineDiscount,
          lineTotal: livePricing.lineTotal,
        },
      ],
      subtotal: livePricing.lineSubtotal,
      discountTotal: livePricing.lineDiscount,
      estimatedTotal: livePricing.lineTotal,
    });
    const waUrl = buildWhatsAppOrderUrl(order);
    setEnquiryResult({ orderNumber: order.orderNumber, waUrl });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="pt-24 pb-24 min-h-screen bg-[#F5F2E9] text-[#22241F]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs text-[#22241F]/65">
          <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-[#20392D] font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Shop Catalogue
          </Link>
          <span>/</span>
          <span className="text-[#20392D] font-medium">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] bg-[#EAE4D3] rounded-sm overflow-hidden border border-[#20392D]/14">
              <img
                src={product.images[activeImageIdx] ?? product.images[0]}
                alt={`${product.name} view ${activeImageIdx + 1}`}
                className="w-full h-full object-cover photo-warm"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`aspect-[4/3] overflow-hidden rounded-sm border-2 transition-colors cursor-pointer ${
                      activeImageIdx === i
                        ? 'border-[#D69A36]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover photo-warm"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Delivery Panels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="bg-[#FAF8F2] border border-[#20392D]/12 p-4 rounded-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#20392D]">
                  <ShieldCheck className="w-4 h-4 text-[#D69A36]" />
                  Handling &amp; Notes
                </div>
                <ul className="space-y-1.5 text-xs text-[#22241F]/78 list-disc pl-4">
                  {product.qualityNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#FAF8F2] border border-[#20392D]/12 p-4 rounded-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#20392D]">
                  <Truck className="w-4 h-4 text-[#D69A36]" />
                  Dispatch Coverage
                </div>
                <p className="text-xs text-[#22241F]/78 leading-relaxed">
                  {product.deliveryInfo}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Pack & Weight Selector + Live Pricing Engine */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3 border-b border-[#20392D]/12 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-code text-xs text-[#20392D]/70 uppercase tracking-[0.14em]">
                  SKU: {product.sku}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium ${
                    isOutOfStock
                      ? 'bg-rose-100 text-rose-800'
                      : isLowStock
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-[#20392D]/10 text-[#20392D]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOutOfStock ? 'bg-rose-600' : isLowStock ? 'bg-[#D69A36]' : 'bg-emerald-600'
                    }`}
                  />
                  {isOutOfStock
                    ? 'Currently Unavailable'
                    : isLowStock
                      ? `Low Stock (${product.stockUnits} ${product.baseUnitLabel}s left)`
                      : `Available (${product.stockUnits} ${product.baseUnitLabel}s in demo stock)`}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                {product.name}
              </h1>

              <p className="text-sm sm:text-base text-[#22241F]/80 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Tactile Pack / Weight Selector Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#20392D]">
                  {product.productType === 'poultry'
                    ? 'Select Weight / Cut Option'
                    : product.productType === 'live-bird'
                      ? 'Select Flock Option'
                      : 'Select Pack / Tray Size'}
                </p>
                <span className="text-[11px] text-[#22241F]/60">
                  Editable demo rates ({state.settings.currencyCode})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {enabledVariants.map((v) => {
                  const preview = calculateVariantPricing(product, v, 1, state.promotions);
                  const active = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`text-left p-4 rounded-sm border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        active
                          ? 'bg-white border-[#20392D] shadow-sm'
                          : 'bg-[#FAF8F2] border-[#20392D]/15 hover:border-[#20392D]/40'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#22241F]">{v.label}</p>
                        {v.subtitle && (
                          <p className="text-xs text-[#22241F]/65 mt-0.5">{v.subtitle}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-sm tabular-nums text-[#22241F]">
                          {formatPrice(preview.packFinalPrice)}
                        </p>
                        <p className="text-[11px] text-[#22241F]/60 tabular-nums">
                          {formatPrice(preview.unitFinalPrice)}/{product.baseUnitLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Bulk Tier Table */}
            {product.discountTiers.length > 0 && livePricing && (
              <div className="bg-[#FAF8F2] border border-[#20392D]/15 rounded-sm p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20392D]">
                    Volume &amp; Bulk Quantity Tiers
                  </p>
                  <span className="text-[11px] font-mono-code text-[#22241F]/65">
                    Selected: {livePricing.baseUnitsTotal} {product.baseUnitLabel}s
                  </span>
                </div>

                <div className="divide-y divide-[#20392D]/10 text-xs">
                  {product.discountTiers.map((tier) => {
                    const isTierActive = livePricing.appliedTier?.id === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => {
                          if (!selectedVariant) return;
                          const neededPacks = Math.max(
                            minPackQty,
                            Math.ceil(tier.minUnits / selectedVariant.unitMultiplier)
                          );
                          setQuantity(neededPacks);
                        }}
                        className={`w-full py-2.5 px-2.5 flex items-center justify-between text-left transition-colors cursor-pointer rounded-sm ${
                          isTierActive ? 'bg-[#D69A36]/18 font-semibold text-[#22241F]' : 'hover:bg-[#EFEAD9]'
                        }`}
                      >
                        <span>
                          {tier.label}{' '}
                          <span className="text-[#22241F]/55">
                            ({tier.minUnits}
                            {tier.maxUnits ? `–${tier.maxUnits}` : '+'} {product.baseUnitLabel}s)
                          </span>
                        </span>
                        <span className={tier.discountValue > 0 ? 'text-[#20392D] font-semibold' : 'text-[#22241F]/55'}>
                          {tier.discountValue > 0
                            ? tier.discountType === 'percentage'
                              ? `${tier.discountValue}% off`
                              : `${formatPrice(tier.discountValue)} off/${product.baseUnitLabel}`
                            : 'Standard rate'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {livePricing.nextTier && livePricing.unitsToNextTier > 0 && (
                  <p className="text-xs text-[#8E6114] bg-[#D69A36]/12 px-3 py-2 rounded-sm">
                    Increase quantity by {livePricing.unitsToNextTier} more {product.baseUnitLabel}s to unlock{' '}
                    <strong>
                      {livePricing.nextTier.discountValue}
                      {livePricing.nextTier.discountType === 'percentage' ? '%' : ` ${state.settings.currencySymbol}`}
                    </strong>{' '}
                    bulk discount.
                  </p>
                )}
              </div>
            )}

            {/* Quantity, Live Breakdown & Action */}
            {livePricing && (
              <div className="bg-[#EFEAD9] border border-[#20392D]/18 p-5 rounded-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#22241F]/65">
                      Quantity ({selectedVariant?.label})
                    </p>
                    <div className="mt-1.5 inline-flex items-center border border-[#20392D]/25 bg-white rounded-sm">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(minPackQty, effectiveQty - 1))}
                        aria-label="Decrease quantity"
                        className="p-2.5 hover:bg-[#EFEAD9] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={minPackQty}
                        value={effectiveQty}
                        onChange={(e) => setQuantity(Math.max(minPackQty, Number(e.target.value) || minPackQty))}
                        aria-label="Quantity"
                        className="w-16 text-center text-sm font-bold tabular-nums focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity(effectiveQty + 1)}
                        aria-label="Increase quantity"
                        className="p-2.5 hover:bg-[#EFEAD9] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#22241F]/65">
                      Total ({livePricing.baseUnitsTotal} {product.baseUnitLabel}s)
                    </p>
                    <div className="flex items-baseline justify-end gap-2">
                      <span className="text-3xl font-bold tabular-nums text-[#22241F]">
                        {formatPrice(livePricing.lineTotal)}
                      </span>
                      {livePricing.lineDiscount > 0 && (
                        <span className="text-sm line-through text-[#22241F]/45 tabular-nums">
                          {formatPrice(livePricing.lineSubtotal)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#20392D] font-medium tabular-nums">
                      Effective: {formatPrice(livePricing.unitFinalPrice)} / {product.baseUnitLabel}
                      {livePricing.marketBenchmarkPackTotal != null && (
                        <span className="text-[#22241F]/60 font-normal">
                          {' '}
                          · Manual Market Ref: {formatPrice(livePricing.marketBenchmarkPackTotal)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {product.enquiryOnly ? (
                  enquiryResult ? (
                    <div className="bg-white border border-[#20392D]/15 p-4 rounded-sm space-y-2.5">
                      <div className="flex items-center gap-2 text-[#20392D] font-semibold text-sm">
                        <CheckCircle2 className="w-4 h-4 text-[#D69A36]" />
                        Live Bird Enquiry Logged ({enquiryResult.orderNumber})
                      </div>
                      <p className="text-xs text-[#22241F]/75">
                        Saved in local demo Admin console. Use the link below if WhatsApp did not open automatically.
                      </p>
                      <a
                        href={enquiryResult.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
                      >
                        <MessageCircle className="w-4 h-4 text-[#D69A36]" />
                        Open WhatsApp Enquiry
                      </a>
                    </div>
                  ) : (
                    <form onSubmit={handleLiveBirdEnquiry} className="space-y-3 pt-2 border-t border-[#20392D]/15">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20392D]">
                        Live Bird Availability &amp; Farm Pickup Enquiry
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Your Name *"
                          value={enquiryName}
                          onChange={(e) => setEnquiryName(e.target.value)}
                          className="px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Phone / WhatsApp *"
                          value={enquiryPhone}
                          onChange={(e) => setEnquiryPhone(e.target.value)}
                          className="px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Preferred pickup day or coop notes (optional)"
                        value={enquiryNotes}
                        onChange={(e) => setEnquiryNotes(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                      />
                      <button
                        type="submit"
                        disabled={isOutOfStock}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#20392D] hover:bg-[#2B4B3B] disabled:opacity-45 text-[#F5F2E9] text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-sm cursor-pointer transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-[#D69A36]" />
                        Send Live Bird Enquiry on WhatsApp
                      </button>
                    </form>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleAdd}
                    className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 bg-[#D69A36] hover:bg-[#E1A846] disabled:bg-[#22241F]/15 disabled:text-[#22241F]/40 text-[#22241F] text-xs sm:text-sm font-bold uppercase tracking-[0.14em] rounded-sm transition-colors cursor-pointer"
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added to Basket
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        {isOutOfStock
                          ? 'Currently Out of Stock'
                          : `Add to Basket · ${formatPrice(livePricing.lineTotal)}`}
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
