import { useState } from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { PromotionRule } from '../../types/store';

export function AdminPromotionsTab() {
  const { state, upsertPromotion, deletePromotion, upsertProduct } = useStore();

  const [name, setName] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(10);
  const [appliesTo, setAppliesTo] = useState<'all' | 'category' | 'products'>('all');
  const [targetCategory, setTargetCategory] = useState('farm-eggs');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2027-12-31');

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const promo: PromotionRule = {
      id: `promo_${Date.now()}`,
      name: name.trim(),
      description: `${value}${discountType === 'percentage' ? '%' : ` ${state.settings.currencySymbol}`} promotional discount`,
      discountType,
      value: Math.max(0, value),
      appliesTo,
      targetIds: appliesTo === 'category' ? [targetCategory] : [],
      startDate,
      endDate,
      enabled: true,
    };
    upsertPromotion(promo);
    setName('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Discount Form */}
        <form
          onSubmit={handleCreatePromo}
          className="lg:col-span-5 bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4"
        >
          <h3 className="text-sm font-semibold text-[#22241F]">Create Scheduled Offer</h3>
          <input
            type="text"
            required
            placeholder="Offer name (e.g., Weekend Harvest 10% Off)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
              className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed per Pack ({state.settings.currencySymbol})</option>
            </select>
            <input
              type="number"
              min={1}
              step="0.5"
              value={value}
              onChange={(e) => setValue(Number(e.target.value) || 0)}
              className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={appliesTo}
              onChange={(e) => setAppliesTo(e.target.value as 'all' | 'category')}
              className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            >
              <option value="all">All Products</option>
              <option value="category">Specific Category</option>
            </select>
            {appliesTo === 'category' && (
              <select
                value={targetCategory}
                onChange={(e) => setTargetCategory(e.target.value)}
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label>
              <span className="text-[#22241F]/65">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full px-2.5 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
              />
            </label>
            <label>
              <span className="text-[#22241F]/65">End Date</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full px-2.5 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Offer
          </button>
        </form>

        {/* Active Offers List */}
        <div className="lg:col-span-7 bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
          <h3 className="text-sm font-semibold text-[#22241F]">Configured Promotions</h3>
          <div className="space-y-3">
            {state.promotions.map((promo) => (
              <div
                key={promo.id}
                className="p-4 border border-[#20392D]/14 bg-[#FAF8F2] rounded-sm flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-[#22241F]">{promo.name}</p>
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#D69A36]/20 text-[#22241F] rounded-sm">
                      {promo.value}
                      {promo.discountType === 'percentage'
                        ? '% off'
                        : ` ${state.settings.currencySymbol} off`}
                    </span>
                  </div>
                  <p className="text-xs text-[#22241F]/65 mt-0.5">
                    Scope: {promo.appliesTo} {promo.targetIds.join(', ')} · {promo.startDate} to{' '}
                    {promo.endDate}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => upsertPromotion({ ...promo, enabled: !promo.enabled })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                      promo.enabled
                        ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                        : 'bg-white text-[#22241F]/65 border-[#20392D]/20'
                    }`}
                  >
                    {promo.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePromotion(promo.id)}
                    className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Featured Products Quick Control */}
          <div className="pt-4 border-t border-[#20392D]/12">
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#20392D] mb-2.5">
              Homepage Featured Products
            </h4>
            <div className="flex flex-wrap gap-2">
              {state.products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => upsertProduct({ ...p, featured: !p.featured })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-sm border cursor-pointer ${
                    p.featured
                      ? 'bg-[#D69A36]/20 border-[#D69A36] text-[#22241F] font-semibold'
                      : 'bg-white border-[#20392D]/15 text-[#22241F]/70'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${p.featured ? 'fill-[#D69A36] text-[#D69A36]' : ''}`} />
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
