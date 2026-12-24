import { useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategoryId, Product, ProductKind, ProductVariant } from '../../types/store';
import { saveMediaFile } from '../../utils/mediaDb';

export function AdminProductsTab() {
  const { state, upsertProduct, deleteProduct, toggleProductEnabled, updateCategory, formatPrice } =
    useStore();

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const filtered = state.products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.sku} ${p.categoryId}`.toLowerCase().includes(q);
  });

  const openNewProduct = () => {
    const blank: Product = {
      id: `prod_${Date.now()}`,
      slug: `farm-product-${Date.now().toString().slice(-4)}`,
      sku: `FF-NEW-${Date.now().toString().slice(-3)}`,
      name: 'New Farm Product',
      categoryId: 'farm-eggs',
      productType: 'egg',
      shortDescription: 'Freshly gathered daily batch.',
      description: 'Editable demo product description.',
      images: ['/images/products/eggs-farm.webp'],
      enabled: true,
      featured: false,
      baseUnitLabel: 'egg',
      basePrice: 12,
      salePrice: null,
      marketReferencePrice: 14,
      minimumOrderQty: 1,
      variants: [
        { id: `v_${Date.now()}_6`, label: '6-Egg Pack', subtitle: 'Small carton', unitMultiplier: 6, enabled: true },
        { id: `v_${Date.now()}_12`, label: '12-Egg Dozen', subtitle: 'Standard pack', unitMultiplier: 12, enabled: true },
      ],
      discountTiers: [
        { id: `t_${Date.now()}_1`, label: 'Standard', minUnits: 1, maxUnits: 29, discountType: 'percentage', discountValue: 0 },
        { id: `t_${Date.now()}_2`, label: 'Tray+ (30+)', minUnits: 30, maxUnits: null, discountType: 'percentage', discountValue: 8 },
      ],
      stockUnits: 120,
      lowStockThreshold: 24,
      available: true,
      enquiryOnly: false,
      qualityNotes: ['Hand-inspected prior to dispatch'],
      deliveryInfo: 'Morning local dispatch or farm pickup.',
    };
    setEditing(blank);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || !editing) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const stored = await saveMediaFile(file);
        uploadedUrls.push(stored.dataUrl);
      }
      setEditing({
        ...editing,
        images: [...editing.images, ...uploadedUrls],
      });
    } finally {
      setUploading(false);
    }
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanSlug =
      editing.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '') || `product-${Date.now()}`;
    upsertProduct({
      ...editing,
      slug: cleanSlug,
      images: editing.images.length > 0 ? editing.images : ['/images/products/eggs-farm.webp'],
    });
    setEditing(null);
  };

  const updateVariantInForm = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editing) return;
    setEditing({
      ...editing,
      variants: editing.variants.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    });
  };

  const addVariantInForm = () => {
    if (!editing) return;
    setEditing({
      ...editing,
      variants: [
        ...editing.variants,
        {
          id: `v_${Date.now()}_${editing.variants.length}`,
          label: 'New Pack',
          subtitle: 'Custom size',
          unitMultiplier: 1,
          enabled: true,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      {/* Category Visibility Controls */}
      <div className="bg-white border border-[#20392D]/15 rounded-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#22241F]">Storefront Category Visibility</h3>
            <p className="text-xs text-[#22241F]/65">
              Hide any categories the farm does not currently offer (e.g., Duck Eggs or Live Birds). Changes hide them across the website immediately.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {state.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateCategory({ ...cat, enabled: !cat.enabled })}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer transition-colors ${
                cat.enabled
                  ? 'bg-[#20392D] text-[#F5F2E9] border-[#20392D]'
                  : 'bg-[#F5F2E9] text-[#22241F]/55 border-[#20392D]/15 line-through'
              }`}
            >
              {cat.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product List Toolbar */}
      <div className="bg-white border border-[#20392D]/15 rounded-sm overflow-hidden">
        <div className="p-4 border-b border-[#20392D]/10 flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by product name, SKU, or category..."
            className="px-3 py-2 text-xs bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm w-full sm:w-72"
          />
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.1em] rounded-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F2] border-b border-[#20392D]/10 text-[11px] uppercase tracking-[0.12em] text-[#22241F]/60">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Base Rate</th>
                <th className="py-3 px-4 font-semibold text-right">Variants</th>
                <th className="py-3 px-4 font-semibold">Visibility</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#20392D]/10">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F2]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]}
                        alt=""
                        className="w-10 h-10 object-cover rounded-sm border border-[#20392D]/10 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-[#22241F]">{p.name}</p>
                        <p className="font-mono-code text-[11px] text-[#22241F]/55">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#22241F]/75">{p.categoryId}</td>
                  <td className="py-3 px-4 text-right font-medium tabular-nums">
                    {formatPrice(p.basePrice)}/{p.baseUnitLabel}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs">
                    {p.variants.filter((v) => v.enabled).length} packs
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleProductEnabled(p.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-medium cursor-pointer ${
                        p.enabled
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {p.enabled ? 'Enabled' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(p))}
                        className="p-1.5 border border-[#20392D]/20 rounded-sm hover:bg-[#EFEAD9] cursor-pointer"
                        title="Edit product"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete "${p.name}" from demo catalogue?`)) {
                            deleteProduct(p.id);
                          }
                        }}
                        className="p-1.5 border border-rose-200 text-rose-700 rounded-sm hover:bg-rose-50 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#141713]/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#20392D]/12 flex items-center justify-between bg-white">
              <h3 className="font-editorial text-xl font-semibold">Edit Product: {editing.name}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 hover:bg-[#EFEAD9] rounded-sm cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveEdit} className="overflow-y-auto p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    Product Name
                  </span>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    URL Slug
                  </span>
                  <input
                    type="text"
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm font-mono-code text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    SKU
                  </span>
                  <input
                    type="text"
                    required
                    value={editing.sku}
                    onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm font-mono-code text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    Category
                  </span>
                  <select
                    value={editing.categoryId}
                    onChange={(e) =>
                      setEditing({ ...editing, categoryId: e.target.value as CategoryId })
                    }
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                  >
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    Product Type
                  </span>
                  <select
                    value={editing.productType}
                    onChange={(e) =>
                      setEditing({ ...editing, productType: e.target.value as ProductKind })
                    }
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                  >
                    <option value="egg">Egg Product</option>
                    <option value="poultry">Chicken / Poultry</option>
                    <option value="live-bird">Live Bird (Enquiry Flow)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                    Base Unit Label (egg, kg, bird)
                  </span>
                  <input
                    type="text"
                    required
                    value={editing.baseUnitLabel}
                    onChange={(e) => setEditing({ ...editing, baseUnitLabel: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                  Short Summary
                </span>
                <input
                  type="text"
                  value={editing.shortDescription}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#20392D]">
                  Full Description
                </span>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-white border border-[#20392D]/20 rounded-sm"
                />
              </label>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.enabled}
                    onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })}
                  />
                  Visible on Storefront
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.enquiryOnly)}
                    onChange={(e) => setEditing({ ...editing, enquiryOnly: e.target.checked })}
                  />
                  Live Bird Enquiry Flow (instead of Cart)
                </label>
              </div>

              {/* Product Images + IndexedDB Upload */}
              <div className="bg-white border border-[#20392D]/15 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#20392D]">
                    Gallery Images (IndexedDB Upload Supported)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EFEAD9] hover:bg-[#E5DEC8] text-xs font-medium rounded-sm cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Saving...' : 'Upload Image(s)'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3">
                  {editing.images.map((img, i) => (
                    <div key={`${img.slice(0, 32)}-${i}`} className="relative group w-24 h-20">
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover rounded-sm border border-[#20392D]/15"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            images: editing.images.filter((_, idx) => idx !== i),
                          })
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-700 text-white rounded-full flex items-center justify-center text-xs cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pack Sizes & Variants */}
              <div className="bg-white border border-[#20392D]/15 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#20392D]">
                    Pack Sizes / Weight Variants
                  </span>
                  <button
                    type="button"
                    onClick={addVariantInForm}
                    className="px-2.5 py-1 bg-[#20392D] text-[#F5F2E9] text-xs rounded-sm cursor-pointer"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {editing.variants.map((v, idx) => (
                    <div
                      key={v.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF8F2] p-2.5 rounded-sm border border-[#20392D]/10 text-xs"
                    >
                      <input
                        type="text"
                        value={v.label}
                        onChange={(e) => updateVariantInForm(idx, { label: e.target.value })}
                        placeholder="Label"
                        className="sm:col-span-4 px-2 py-1.5 bg-white border border-[#20392D]/20 rounded-sm"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={v.unitMultiplier}
                        onChange={(e) =>
                          updateVariantInForm(idx, {
                            unitMultiplier: Number(e.target.value) || 1,
                          })
                        }
                        title="Base units in pack"
                        placeholder="Units"
                        className="sm:col-span-2 px-2 py-1.5 bg-white border border-[#20392D]/20 rounded-sm tabular-nums"
                      />
                      <input
                        type="number"
                        step="0.5"
                        value={v.priceOverride ?? ''}
                        onChange={(e) =>
                          updateVariantInForm(idx, {
                            priceOverride: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        placeholder="Fixed Price (opt)"
                        className="sm:col-span-3 px-2 py-1.5 bg-white border border-[#20392D]/20 rounded-sm tabular-nums"
                      />
                      <label className="sm:col-span-2 inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={v.enabled}
                          onChange={(e) =>
                            updateVariantInForm(idx, { enabled: e.target.checked })
                          }
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            variants: editing.variants.filter((_, i) => i !== idx),
                          })
                        }
                        className="sm:col-span-1 text-rose-700 hover:underline cursor-pointer"
                      >
                        Del
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-[#20392D]/12">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 border border-[#20392D]/25 rounded-sm text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#20392D] text-[#F5F2E9] rounded-sm text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                >
                  Save Product Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
