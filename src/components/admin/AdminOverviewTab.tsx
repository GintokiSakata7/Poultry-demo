import { AlertTriangle, ArrowUpRight, Boxes, ClipboardList, IndianRupee, PackageCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function AdminOverviewTab({ onNavigateTab }: { onNavigateTab: (tab: string) => void }) {
  const { state, formatPrice } = useStore();

  const totalProducts = state.products.length;
  const activeProducts = state.products.filter((p) => p.enabled && p.available).length;
  const lowStockProducts = state.products.filter(
    (p) => p.enabled && p.stockUnits <= p.lowStockThreshold
  );
  const newOrders = state.orders.filter((o) => o.status === 'NEW');
  const pendingOrders = state.orders.filter(
    (o) => o.status !== 'COMPLETED' && o.status !== 'CANCELLED'
  );
  const recentEnquiries = state.orders.filter(
    (o) => o.type === 'bulk' || o.type === 'live-bird-enquiry'
  );
  const totalEstimatedOrderValue = state.orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.estimatedTotal, 0);

  const metrics = [
    {
      label: 'Total Products',
      value: String(totalProducts),
      sub: `${activeProducts} active on storefront`,
      icon: Boxes,
      tab: 'products',
    },
    {
      label: 'Low-Stock Alerts',
      value: String(lowStockProducts.length),
      sub: lowStockProducts.length > 0 ? 'Needs restock threshold review' : 'All stocks healthy',
      icon: AlertTriangle,
      tab: 'inventory',
      alert: lowStockProducts.length > 0,
    },
    {
      label: 'New & Pending Orders',
      value: `${newOrders.length} / ${pendingOrders.length}`,
      sub: `${recentEnquiries.length} bulk / bird enquiries`,
      icon: ClipboardList,
      tab: 'orders',
    },
    {
      label: 'Est. Local Order Value',
      value: formatPrice(totalEstimatedOrderValue),
      sub: `From ${state.orders.length} local demo records`,
      icon: IndianRupee,
      tab: 'orders',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.label}
              type="button"
              onClick={() => onNavigateTab(m.tab)}
              className={`text-left p-5 rounded-sm border transition-colors cursor-pointer bg-white ${
                m.alert
                  ? 'border-amber-400 hover:border-amber-500'
                  : 'border-[#20392D]/15 hover:border-[#20392D]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#22241F]/60">
                  {m.label}
                </span>
                <Icon
                  className={`w-4 h-4 ${m.alert ? 'text-amber-600' : 'text-[#20392D]/70'}`}
                />
              </div>
              <p className="text-2xl font-bold tabular-nums text-[#22241F]">{m.value}</p>
              <p className="text-xs text-[#22241F]/65 mt-1">{m.sub}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white border border-[#20392D]/15 rounded-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[#20392D]/10 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-[#22241F]">Recent Local Demo Orders</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-medium text-[#20392D] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Manage All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#20392D]/10">
            {state.orders.slice(0, 5).map((o) => (
              <div key={o.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-xs font-medium text-[#20392D]">
                      {o.orderNumber}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] uppercase bg-[#F5F2E9] border border-[#20392D]/15 rounded-sm">
                      {o.type}
                    </span>
                  </div>
                  <p className="text-xs text-[#22241F]/70 truncate mt-0.5">
                    {o.businessName || o.customerName} · {o.items.length} item line(s)
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold tabular-nums">{formatPrice(o.estimatedTotal)}</p>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-[#20392D] font-semibold">
                    {o.status.replace(/_/g, ' ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock & Category Visibility */}
        <div className="lg:col-span-5 bg-white border border-[#20392D]/15 rounded-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[#20392D]/10 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-[#22241F]">Inventory &amp; Stock Watch</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('inventory')}
              className="text-xs font-medium text-[#20392D] hover:underline cursor-pointer"
            >
              Adjust Stock
            </button>
          </div>
          <div className="p-5 space-y-3">
            {lowStockProducts.length === 0 ? (
              <div className="flex items-center gap-2.5 text-sm text-[#20392D] bg-[#F5F2E9] p-3.5 rounded-sm">
                <PackageCheck className="w-4 h-4 shrink-0" />
                <span>Every enabled SKU is above its low-stock alert threshold.</span>
              </div>
            ) : (
              lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-3 bg-amber-50 border border-amber-200 rounded-sm text-xs"
                >
                  <div>
                    <p className="font-semibold text-amber-950">{p.name}</p>
                    <p className="text-amber-800">
                      Threshold: {p.lowStockThreshold} {p.baseUnitLabel}s
                    </p>
                  </div>
                  <span className="font-mono-code font-bold text-amber-900">
                    {p.stockUnits} {p.baseUnitLabel}s
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
