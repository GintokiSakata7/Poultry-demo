import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, MessageCircle, Minus, Plus, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateVariantPricing } from '../utils/pricingEngine';
import type { OrderLineItem, OrderRecord } from '../types/store';

export function BulkOrderPage() {
  const { state, formatPrice, submitDemoOrder, buildWhatsAppOrderUrl } = useStore();

  const wholesaleCandidates = useMemo(
    () => state.products.filter((p) => p.enabled && p.productType !== 'live-bird'),
    [state.products]
  );

  // Map productId -> { variantId, qty }
  const [quantities, setQuantities] = useState<Record<string, { variantId: string; qty: number }>>(
    () => {
      const init: Record<string, { variantId: string; qty: number }> = {};
      for (const p of wholesaleCandidates) {
        const enabledVars = p.variants.filter((v) => v.enabled);
        const bulkVar =
          enabledVars[enabledVars.length - 1] ?? enabledVars[0];
        if (bulkVar) {
          init[p.id] = { variantId: bulkVar.id, qty: 0 };
        }
      }
      return init;
    }
  );

  const [cadence, setCadence] = useState<'daily' | 'weekly' | 'one-time'>('weekly');
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [requirements, setRequirements] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    order: OrderRecord;
    waUrl: string;
    mode: 'quote' | 'whatsapp';
  } | null>(null);

  const lineSummary = useMemo(() => {
    const items: OrderLineItem[] = [];
    let subtotal = 0;
    let discountTotal = 0;
    let estimatedTotal = 0;

    for (const p of wholesaleCandidates) {
      const sel = quantities[p.id];
      if (!sel || sel.qty <= 0) continue;
      const variant = p.variants.find((v) => v.id === sel.variantId) ?? p.variants[0];
      if (!variant) continue;
      const res = calculateVariantPricing(p, variant, sel.qty, state.promotions);
      items.push({
        productId: p.id,
        productName: p.name,
        variantLabel: variant.label,
        quantity: sel.qty,
        baseUnitsTotal: res.baseUnitsTotal,
        unitPriceOriginal: res.packListPrice,
        unitPriceFinal: res.packFinalPrice,
        lineSubtotal: res.lineSubtotal,
        lineDiscount: res.lineDiscount,
        lineTotal: res.lineTotal,
      });
      subtotal += res.lineSubtotal;
      discountTotal += res.lineDiscount;
      estimatedTotal += res.lineTotal;
    }
    return { items, subtotal, discountTotal, estimatedTotal };
  }, [wholesaleCandidates, quantities, state.promotions]);

  const setProductSelection = (productId: string, variantId: string, qty: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: { variantId, qty: Math.max(0, qty) },
    }));
  };

  const handleSubmit = (mode: 'quote' | 'whatsapp') => {
    setError('');
    if (!businessName.trim() || !contactName.trim() || !phone.trim() || !pinCode.trim()) {
      setError('Please enter business name, contact person, phone number, and PIN code.');
      return;
    }
    if (lineSummary.items.length === 0 && !requirements.trim()) {
      setError('Select at least one bulk item quantity or describe your requirements.');
      return;
    }

    const order = submitDemoOrder({
      type: 'bulk',
      businessName: businessName.trim(),
      customerName: contactName.trim(),
      phone: phone.trim(),
      address: location.trim() || 'Commercial Kitchen / Store',
      pinCode: pinCode.trim(),
      fulfillmentMethod: 'delivery',
      supplyCadence: cadence,
      notes: requirements.trim() || (mode === 'quote' ? 'Custom Wholesale Quote Requested' : 'Wholesale Enquiry'),
      items: lineSummary.items,
      subtotal: lineSummary.subtotal,
      discountTotal: lineSummary.discountTotal,
      estimatedTotal: lineSummary.estimatedTotal,
    });

    const waUrl = buildWhatsAppOrderUrl(order);
    setSubmitted({ order, waUrl, mode });
    if (mode === 'whatsapp') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <main className="pt-20 pb-24 min-h-screen bg-[#F5F2E9] text-[#22241F]">
      {/* Wholesale Top Banner */}
      <section className="bg-[#20392D] text-[#F5F2E9] py-14 lg:py-20 px-5 sm:px-8 lg:px-14 border-b border-[#A4AD91]/20">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D69A36]">
              Wholesale &amp; Commercial Supply Desk
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-[-0.02em]">
              Consistent morning crates for kitchens that run on volume.
            </h1>
            <p className="text-sm sm:text-base text-[#E3DEC9]/85 max-w-2xl leading-relaxed">
              Configure daily, weekly, or one-time supplies across regular farm eggs, country eggs, specialty trays, and dressed poultry. Volume pricing tiers calculate automatically from your Admin price configuration.
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/farm/bulk-crates.webp"
              alt="Wholesale 30-egg trays packed inside kraft boxes"
              className="w-full aspect-[16/10] object-cover rounded-sm border border-[#F5F2E9]/15"
            />
          </div>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 pt-12">
        {submitted ? (
          <div className="max-w-2xl mx-auto bg-white border border-[#20392D]/18 p-8 rounded-sm space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#20392D] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D69A36]">
                  {submitted.mode === 'quote'
                    ? 'Wholesale Quote Request Logged (Demo)'
                    : 'Wholesale WhatsApp Draft Prepared (Demo)'}
                </p>
                <h2 className="font-editorial text-3xl mt-1">
                  Reference #{submitted.order.orderNumber}
                </h2>
                <p className="text-sm text-[#22241F]/75 mt-2 leading-relaxed">
                  Your wholesale sheet for{' '}
                  <strong>{submitted.order.businessName}</strong> ({submitted.order.supplyCadence}{' '}
                  supply) has been recorded in the local demo{' '}
                  <Link to="/admin" className="underline font-semibold text-[#20392D]">
                    Admin Orders Console
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="bg-[#F5F2E9] p-4 rounded-sm text-sm space-y-1.5 border border-[#20392D]/10">
              <div className="flex justify-between">
                <span>Estimated Sheet Total</span>
                <span className="font-bold tabular-nums">
                  {formatPrice(submitted.order.estimatedTotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#20392D]">
                <span>Tier Discounts Applied</span>
                <span className="tabular-nums">
                  -{formatPrice(submitted.order.discountTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={submitted.waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#D69A36]" />
                Send Wholesale Sheet via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="px-5 py-3 border border-[#20392D]/25 text-xs font-semibold uppercase tracking-[0.12em] rounded-sm cursor-pointer"
              >
                Edit / New Requisition
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Commercial Requisition Sheet */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#20392D]/15 pb-3">
                <div>
                  <h2 className="font-editorial text-2xl">1. Select Wholesale Lots</h2>
                  <p className="text-xs text-[#22241F]/65">
                    Pick pack or crate format and enter lot quantities to preview live tier discounts.
                  </p>
                </div>
                <span className="text-[11px] font-mono-code bg-[#EFEAD9] px-2.5 py-1 rounded-sm">
                  Live Demo Rates
                </span>
              </div>

              <div className="space-y-3">
                {wholesaleCandidates.map((p) => {
                  const enabledVars = p.variants.filter((v) => v.enabled);
                  const sel = quantities[p.id] ?? { variantId: enabledVars[0]?.id ?? '', qty: 0 };
                  const variant =
                    enabledVars.find((v) => v.id === sel.variantId) ?? enabledVars[0];
                  if (!variant) return null;

                  const preview = calculateVariantPricing(
                    p,
                    variant,
                    Math.max(1, sel.qty),
                    state.promotions
                  );

                  return (
                    <div
                      key={p.id}
                      className={`bg-[#FAF8F2] border rounded-sm p-4 transition-colors ${
                        sel.qty > 0 ? 'border-[#20392D] bg-white' : 'border-[#20392D]/15'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-16 h-16 object-cover rounded-sm shrink-0 border border-[#20392D]/10"
                          />
                          <div className="min-w-0">
                            <p className="font-mono-code text-[10px] text-[#20392D]/65">
                              {p.sku}
                            </p>
                            <h3 className="font-editorial text-lg font-medium truncate">
                              {p.name}
                            </h3>
                            <p className="text-xs text-[#22241F]/65">
                              {p.discountTiers.length > 0
                                ? `Bulk tiers up to ${Math.max(
                                    ...p.discountTiers.map((t) => t.discountValue)
                                  )}% off`
                                : 'Standard commercial rate'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                          <select
                            value={variant.id}
                            onChange={(e) =>
                              setProductSelection(p.id, e.target.value, sel.qty)
                            }
                            aria-label={`Pack format for ${p.name}`}
                            className="text-xs bg-[#F5F2E9] border border-[#20392D]/20 rounded-sm px-2.5 py-2 font-medium"
                          >
                            {enabledVars.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.label}
                              </option>
                            ))}
                          </select>

                          <div className="inline-flex items-center border border-[#20392D]/25 bg-white rounded-sm">
                            <button
                              type="button"
                              onClick={() =>
                                setProductSelection(p.id, variant.id, sel.qty - 1)
                              }
                              aria-label={`Decrease ${p.name}`}
                              className="p-2 hover:bg-[#EFEAD9] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={sel.qty}
                              onChange={(e) =>
                                setProductSelection(
                                  p.id,
                                  variant.id,
                                  Number(e.target.value) || 0
                                )
                              }
                              aria-label={`Quantity for ${p.name}`}
                              className="w-12 text-center text-xs font-bold tabular-nums focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProductSelection(p.id, variant.id, sel.qty + 1)
                              }
                              aria-label={`Increase ${p.name}`}
                              className="p-2 hover:bg-[#EFEAD9] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {sel.qty > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#20392D]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-[#20392D] font-medium">
                            {preview.baseUnitsTotal} {p.baseUnitLabel}s total ·{' '}
                            {preview.appliedTier ? preview.appliedTier.label : 'Base rate'}
                          </span>
                          <span className="font-bold tabular-nums">
                            {formatPrice(preview.lineTotal)}
                            {preview.lineDiscount > 0 && (
                              <span className="ml-1.5 text-[#20392D] font-normal">
                                (Saved {formatPrice(preview.lineDiscount)})
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Business Details & Summary */}
            <div className="lg:col-span-5 bg-[#FAF8F2] border border-[#20392D]/18 p-6 rounded-sm space-y-5 lg:sticky lg:top-24">
              <div className="flex items-center gap-2 border-b border-[#20392D]/12 pb-3">
                <PackageCheck className="w-5 h-5 text-[#20392D]" />
                <h2 className="font-editorial text-2xl">2. Supply Schedule &amp; Quote</h2>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#20392D] mb-2">
                  Delivery Cadence
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['daily', 'weekly', 'one-time'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCadence(c)}
                      className={`py-2 px-3 text-xs font-semibold uppercase tracking-[0.1em] rounded-sm border cursor-pointer transition-colors ${
                        cadence === c
                          ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                          : 'bg-[#F5F2E9] text-[#22241F] border-[#20392D]/20'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Business / Kitchen / Bakery Name *"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Contact Person *"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Delivery Area / Street"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="col-span-2 px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                  />
                  <input
                    type="text"
                    placeholder="PIN Code *"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Custom weight grades, standing weekly crate targets, or preferred delivery dock times..."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm"
                />
              </div>

              {/* Estimated Sheet Value */}
              <div className="bg-[#EFEAD9] border border-[#20392D]/15 p-4 rounded-sm space-y-1.5 text-sm">
                <div className="flex justify-between text-[#22241F]/70">
                  <span>Selected Lots ({lineSummary.items.length})</span>
                  <span className="tabular-nums">{formatPrice(lineSummary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#20392D] font-medium">
                  <span>Bulk Tier Savings</span>
                  <span className="tabular-nums">-{formatPrice(lineSummary.discountTotal)}</span>
                </div>
                <div className="pt-2 border-t border-[#20392D]/12 flex justify-between font-bold text-base">
                  <span>Estimated Supply Value</span>
                  <span className="tabular-nums">{formatPrice(lineSummary.estimatedTotal)}</span>
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-sm">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSubmit('whatsapp')}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs font-bold uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit('quote')}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs font-bold uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  Request Quote
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
