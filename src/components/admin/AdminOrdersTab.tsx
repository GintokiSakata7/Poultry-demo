import { useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { OrderStatus } from '../../types/store';

const ORDER_STATUSES: OrderStatus[] = [
  'NEW',
  'CONTACTED',
  'CONFIRMED',
  'PACKING',
  'OUT_FOR_DELIVERY',
  'COMPLETED',
  'CANCELLED',
];

export function AdminOrdersTab() {
  const { state, updateOrderStatus, formatPrice, buildWhatsAppOrderUrl } = useStore();
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<'all' | 'retail' | 'bulk' | 'live-bird-enquiry'>('all');
  const [search, setSearch] = useState('');

  const filtered = state.orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
    if (typeFilter !== 'all' && o.type !== typeFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${o.orderNumber} ${o.customerName} ${o.businessName ?? ''} ${o.phone} ${o.pinCode}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-[#20392D]/15 p-4 rounded-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#22241F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, PIN..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          >
            <option value="all">All Order Types</option>
            <option value="retail">Retail Basket</option>
            <option value="bulk">Bulk / Wholesale</option>
            <option value="live-bird-enquiry">Live Bird Enquiries</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
            className="px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#20392D]/15 p-10 text-center rounded-sm text-sm text-[#22241F]/65">
            No matching demo orders or enquiries found. Orders submitted on the storefront or bulk page appear here automatically.
          </div>
        ) : (
          filtered.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#20392D]/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code text-sm font-bold text-[#20392D]">
                      {order.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] bg-[#EFEAD9] border border-[#20392D]/15 rounded-sm">
                      {order.type}
                    </span>
                    {order.supplyCadence && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold uppercase bg-[#D69A36]/20 text-[#22241F] rounded-sm">
                        {order.supplyCadence}
                      </span>
                    )}
                    <span className="text-xs text-[#22241F]/55">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="font-semibold text-base text-[#22241F] mt-1">
                    {order.businessName ? `${order.businessName} — ` : ''}
                    {order.customerName}
                  </p>
                  <p className="text-xs text-[#22241F]/70 mt-0.5">
                    Phone: {order.phone} · Fulfillment: {order.fulfillmentMethod} · Address:{' '}
                    {order.address} (PIN: {order.pinCode})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    aria-label={`Status for ${order.orderNumber}`}
                    className="px-3 py-2 text-xs font-semibold bg-[#FAF8F2] border border-[#20392D]/25 rounded-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>

                  <a
                    href={buildWhatsAppOrderUrl(order)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold rounded-sm hover:bg-[#2B4B3B]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#D69A36]" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                <div className="lg:col-span-8 space-y-1.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between py-1.5 border-b border-[#20392D]/8 last:border-0"
                    >
                      <span>
                        <strong>{item.productName}</strong> — {item.variantLabel} × {item.quantity}{' '}
                        <span className="text-[#22241F]/55">({item.baseUnitsTotal} units)</span>
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                  {order.notes && (
                    <p className="pt-1 text-[#22241F]/70 italic">Note: {order.notes}</p>
                  )}
                </div>

                <div className="lg:col-span-4 bg-[#FAF8F2] border border-[#20392D]/10 p-3 rounded-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#22241F]/65">Subtotal</span>
                    <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#20392D]">
                    <span>Discount</span>
                    <span className="tabular-nums">-{formatPrice(order.discountTotal)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-1 border-t border-[#20392D]/10">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatPrice(order.estimatedTotal)}</span>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
