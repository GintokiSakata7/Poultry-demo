import { useState } from 'react';
import { AlertTriangle, CheckCircle2, History } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function AdminInventoryTab() {
  const { state, adjustStock, upsertProduct } = useStore();
  const [filterLowOnly, setFilterLowOnly] = useState(false);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [draftStock, setDraftStock] = useState<Record<string, number>>({});

  const visibleProducts = state.products.filter(
    (p) => !filterLowOnly || p.stockUnits <= p.lowStockThreshold
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#20392D]/15 rounded-sm overflow-hidden">
        <div className="p-4 border-b border-[#20392D]/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#22241F]">Stock Levels &amp; Thresholds</h3>
            <p className="text-xs text-[#22241F]/65">
              Adjust base unit quantities (eggs, kg, or birds), set low-stock alerts, and mark availability.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer bg-[#FAF8F2] px-3 py-1.5 border border-[#20392D]/15 rounded-sm">
            <input
              type="checkbox"
              checked={filterLowOnly}
              onChange={(e) => setFilterLowOnly(e.target.checked)}
            />
            Low-Stock Alerts Only
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF8F2] border-b border-[#20392D]/10 text-[11px] uppercase tracking-[0.12em] text-[#22241F]/65">
                <th className="py-3 px-4 font-semibold">Item</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Current Stock</th>
                <th className="py-3 px-3 font-semibold text-right">Alert Threshold</th>
                <th className="py-3 px-3 font-semibold">New Stock &amp; Note</th>
                <th className="py-3 px-4 font-semibold text-right">Apply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#20392D]/10">
              {visibleProducts.map((p) => {
                const isOut = !p.available || p.stockUnits <= 0;
                const isLow = p.available && p.stockUnits > 0 && p.stockUnits <= p.lowStockThreshold;
                const targetVal = draftStock[p.id] ?? p.stockUnits;

                return (
                  <tr key={p.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-sm text-[#22241F]">{p.name}</p>
                      <p className="font-mono-code text-[10px] text-[#22241F]/55">
                        {p.sku} · Base: {p.baseUnitLabel}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => upsertProduct({ ...p, available: !p.available })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-medium cursor-pointer border ${
                          isOut
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : isLow
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isLow ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {!p.available ? 'Marked Unavailable' : isLow ? 'Low Stock' : 'Available'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right font-mono-code font-semibold tabular-nums">
                      {p.stockUnits} {p.baseUnitLabel}s
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        value={p.lowStockThreshold}
                        onChange={(e) =>
                          upsertProduct({
                            ...p,
                            lowStockThreshold: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-20 text-right px-2 py-1 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={targetVal}
                          onChange={(e) =>
                            setDraftStock({
                              ...draftStock,
                              [p.id]: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-20 px-2 py-1 bg-white border border-[#20392D]/20 rounded-sm tabular-nums"
                        />
                        <input
                          type="text"
                          placeholder="Reason (e.g. Morning lay)"
                          value={reasons[p.id] ?? ''}
                          onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })}
                          className="w-40 px-2 py-1 bg-white border border-[#20392D]/20 rounded-sm"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          adjustStock(
                            p.id,
                            targetVal,
                            reasons[p.id] || 'Manual stock update'
                          );
                          setReasons({ ...reasons, [p.id]: '' });
                        }}
                        className="px-3 py-1.5 bg-[#20392D] text-[#F5F2E9] rounded-sm font-semibold cursor-pointer hover:bg-[#2B4B3B]"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement Log */}
      <div className="bg-white border border-[#20392D]/15 rounded-sm p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#22241F]">
          <History className="w-4 h-4 text-[#20392D]" />
          Recent Stock Updates (Sample Log)
        </div>
        <div className="divide-y divide-[#20392D]/10 text-xs">
          {state.stockLogs.slice(0, 8).map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
              <div>
                <span className="font-semibold">{log.productName}</span>
                <span className="text-[#22241F]/65 ml-2">— {log.reason}</span>
              </div>
              <div className="font-mono-code text-right shrink-0">
                <span className={log.deltaUnits >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                  {log.deltaUnits >= 0 ? `+${log.deltaUnits}` : log.deltaUnits}
                </span>{' '}
                → <strong>{log.newStockUnits}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
