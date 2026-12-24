import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, Truck, Store, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRecord } from '../types/store';

export function CartDrawer() {
  const {
    state,
    cartSummary,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    updateCartVariant,
    removeFromCart,
    clearCart,
    formatPrice,
    submitDemoOrder,
    buildWhatsAppOrderUrl,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<{
    order: OrderRecord;
    waUrl: string;
  } | null>(null);

  if (!isCartOpen) return null;

  const belowMinimum =
    cartSummary.estimatedTotal > 0 &&
    cartSummary.estimatedTotal < state.settings.minimumOrderAmount;

  const handleCheckoutWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (cartSummary.items.length === 0) {
      setFormError('Your cart is empty.');
      return;
    }
    if (!customerName.trim() || !phone.trim()) {
      setFormError('Please enter your name and contact phone number.');
      return;
    }
    if (fulfillmentMethod === 'delivery' && (!address.trim() || !pinCode.trim())) {
      setFormError('Please enter your delivery address and PIN code, or select Farm Pickup.');
      return;
    }

    const order = submitDemoOrder({
      type: 'retail',
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: fulfillmentMethod === 'pickup' ? 'Farm-Gate Collection' : address.trim(),
      pinCode: fulfillmentMethod === 'pickup' ? 'PICKUP' : pinCode.trim(),
      fulfillmentMethod,
      notes: notes.trim(),
      items: cartSummary.items.map((entry) => entry.lineItem),
      subtotal: cartSummary.subtotal,
      discountTotal: cartSummary.discountTotal,
      estimatedTotal: cartSummary.estimatedTotal,
    });

    const waUrl = buildWhatsAppOrderUrl(order);
    setSubmittedOrder({ order, waUrl });
    clearCart();
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const resetAndClose = () => {
    setSubmittedOrder(null);
    setFormError('');
    setIsCartOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141713]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart Drawer"
    >
      <div className="absolute inset-0" onClick={resetAndClose} />

      <aside className="relative z-10 w-full max-w-[460px] h-full bg-[#F5F2E9] text-[#22241F] flex flex-col shadow-2xl border-l border-[#20392D]/15">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#20392D]/12 flex items-center justify-between bg-[#EFEAD9]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#20392D]" />
            <div>
              <h2 className="font-editorial text-xl font-semibold leading-none">
                Your Farm Basket
              </h2>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#20392D]/70 mt-1">
                {cartSummary.totalItemsCount} {cartSummary.totalItemsCount === 1 ? 'pack' : 'packs'} · Demo Order Draft
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close basket"
            className="p-2 text-[#22241F]/70 hover:text-[#22241F] hover:bg-[#20392D]/8 rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {submittedOrder ? (
            <div className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#20392D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D69A36]">
                    Local Demo Order Recorded
                  </p>
                  <h3 className="font-editorial text-2xl mt-1">
                    Ref #{submittedOrder.order.orderNumber}
                  </h3>
                  <p className="text-xs text-[#22241F]/75 mt-1.5 leading-relaxed">
                    This is a frontend demo preview — no online payment was processed and the order is not officially confirmed until confirmed directly with the farm. It has also been saved locally to the{' '}
                    <Link
                      to="/admin"
                      onClick={resetAndClose}
                      className="underline font-semibold text-[#20392D]"
                    >
                      Admin Orders Console
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#20392D]/10 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#22241F]/65">Estimated Amount</span>
                  <span className="font-bold tabular-nums">
                    {formatPrice(submittedOrder.order.estimatedTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#22241F]/65">Fulfillment</span>
                  <span className="capitalize">{submittedOrder.order.fulfillmentMethod}</span>
                </div>
              </div>

              <a
                href={submittedOrder.waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#D69A36]" />
                Re-Open WhatsApp Message
              </a>
            </div>
          ) : cartSummary.items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#20392D]/8 flex items-center justify-center text-[#20392D]/60">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl mb-1.5">Your basket is empty</h3>
                <p className="text-sm text-[#22241F]/70 max-w-xs mx-auto">
                  Select morning brown eggs, country eggs, or cleanly dressed farm poultry to prepare your WhatsApp order.
                </p>
              </div>
              <Link
                to="/shop"
                onClick={resetAndClose}
                className="inline-flex items-center justify-center px-5 py-2.5 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <div className="space-y-4">
                {cartSummary.items.map(({ cartItem, product, breakdown }) => {
                  const enabledVariants = product.variants.filter((v) => v.enabled);
                  return (
                    <div
                      key={cartItem.id}
                      className="bg-white/90 border border-[#20392D]/12 p-4 rounded-sm flex gap-3.5"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-20 h-20 object-cover rounded-sm shrink-0 border border-[#20392D]/10"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${product.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="font-editorial text-base font-medium leading-snug hover:text-[#20392D] truncate"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(cartItem.id)}
                            aria-label={`Remove ${product.name}`}
                            className="text-[#22241F]/40 hover:text-rose-700 p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Pack Size Switcher inside Cart */}
                        <div className="mt-2">
                          <select
                            value={breakdown.variant.id}
                            onChange={(e) => updateCartVariant(cartItem.id, e.target.value)}
                            aria-label="Select pack size"
                            className="w-full text-xs bg-[#F5F2E9] border border-[#20392D]/18 rounded-sm px-2 py-1.5 font-medium text-[#22241F]"
                          >
                            {enabledVariants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity Stepper & Pricing */}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#20392D]/20 rounded-sm bg-[#F5F2E9]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 hover:bg-[#20392D]/10 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {cartItem.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 hover:bg-[#20392D]/10 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="text-sm font-bold tabular-nums text-[#22241F]">
                              {formatPrice(breakdown.lineTotal)}
                            </p>
                            {breakdown.lineDiscount > 0 && (
                              <p className="text-[11px] text-[#20392D] font-semibold">
                                Saved {formatPrice(breakdown.lineDiscount)}
                                {breakdown.appliedTier
                                  ? ` (${breakdown.appliedTier.discountValue}% bulk)`
                                  : ''}
                              </p>
                            )}
                          </div>
                        </div>

                        {breakdown.nextTier && breakdown.unitsToNextTier > 0 && (
                          <p className="mt-2 text-[11px] text-[#8E6114] bg-[#D69A36]/12 px-2 py-1 rounded-sm">
                            Add {breakdown.unitsToNextTier} more {product.baseUnitLabel}s to unlock{' '}
                            {breakdown.nextTier.discountValue}% bulk savings
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Totals Summary */}
              <div className="bg-[#EFEAD9] border border-[#20392D]/15 p-4 rounded-sm space-y-2 text-sm">
                <div className="flex justify-between text-[#22241F]/75">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(cartSummary.subtotal)}</span>
                </div>
                {cartSummary.discountTotal > 0 && (
                  <div className="flex justify-between text-[#20392D] font-medium">
                    <span>Bulk &amp; Pack Savings</span>
                    <span className="tabular-nums">-{formatPrice(cartSummary.discountTotal)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#20392D]/15 flex justify-between font-bold text-base">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatPrice(cartSummary.estimatedTotal)}</span>
                </div>
                {belowMinimum && (
                  <p className="text-[11px] text-amber-800 pt-1">
                    Note: Configured suggested minimum order is{' '}
                    {formatPrice(state.settings.minimumOrderAmount)}.
                  </p>
                )}
              </div>

              {/* WhatsApp Ordering Details Form */}
              <form id="cart-whatsapp-form" onSubmit={handleCheckoutWhatsApp} className="space-y-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#20392D]">
                  Fulfillment &amp; WhatsApp Order Details
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('delivery')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-sm border transition-colors cursor-pointer ${
                      fulfillmentMethod === 'delivery'
                        ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                        : 'bg-white text-[#22241F] border-[#20392D]/20'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Morning Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('pickup')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-sm border transition-colors cursor-pointer ${
                      fulfillmentMethod === 'pickup'
                        ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                        : 'bg-white text-[#22241F] border-[#20392D]/20'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    Farm Pickup
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone / WhatsApp *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
                  />
                </div>

                {fulfillmentMethod === 'delivery' && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Street / Apartment Address *"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="col-span-2 px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="PIN Code *"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      className="px-3 py-2.5 text-sm bg-white border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
                    />
                  </div>
                )}

                <textarea
                  rows={2}
                  placeholder="Optional delivery or cut preference notes (e.g., skin-on, gate instructions)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#20392D]/20 rounded-sm focus:outline-none focus:border-[#20392D]"
                />

                {formError && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-sm">
                    {formError}
                  </p>
                )}

                <p className="text-[11px] text-[#22241F]/60 leading-relaxed">
                  Demo Notice: Clicking below logs a local order draft in the Admin console and opens a pre-filled WhatsApp message without online payment.
                </p>
              </form>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {!submittedOrder && cartSummary.items.length > 0 && (
          <div className="p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#20392D]/12 bg-[#EFEAD9]">
            <button
              type="submit"
              form="cart-whatsapp-form"
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer shadow-sm"
            >
              <MessageCircle className="w-4 h-4 text-[#D69A36]" />
              Order via WhatsApp · {formatPrice(cartSummary.estimatedTotal)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
