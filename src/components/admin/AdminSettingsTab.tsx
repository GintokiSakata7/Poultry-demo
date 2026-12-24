import { useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { saveMediaFile } from '../../utils/mediaDb';

export function AdminSettingsTab() {
  const { state, updateSettings, resetDemoData } = useStore();
  const { settings } = state;
  const [areasInput, setAreasInput] = useState(settings.deliveryAreas.join(', '));
  const [resetDone, setResetDone] = useState(false);

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files?.[0]) return;
    const saved = await saveMediaFile(files[0]);
    updateSettings({ ...settings, logoUrl: saved.dataUrl });
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        'Reset all products, prices, promotions, farm content, local orders, and uploaded media back to the default FIELD & FLOCK demo state?'
      )
    ) {
      return;
    }
    await resetDemoData();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#20392D]/10 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#22241F]">
              Brand Identity &amp; Central Store Configuration
            </h3>
            <p className="text-xs text-[#22241F]/65">
              Rebrand name, logo, WhatsApp routing number, currency, and delivery PINs instantly.
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EFEAD9] text-xs font-medium rounded-sm cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Upload Brand Logo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleLogoUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Brand Name</span>
            <input
              type="text"
              value={settings.brandName}
              onChange={(e) => updateSettings({ ...settings, brandName: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Tagline</span>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => updateSettings({ ...settings, tagline: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">
              WhatsApp Number (Country code + digits, no +)
            </span>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) => updateSettings({ ...settings, whatsappNumber: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm font-mono-code"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">
              Display Phone Text
            </span>
            <input
              type="text"
              value={settings.phoneDisplay}
              onChange={(e) => updateSettings({ ...settings, phoneDisplay: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Contact Email</span>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => updateSettings({ ...settings, contactEmail: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">
              Minimum Suggested Order ({settings.currencySymbol})
            </span>
            <input
              type="number"
              min={0}
              value={settings.minimumOrderAmount}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  minimumOrderAmount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">
              Currency Symbol &amp; Code
            </span>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={settings.currencySymbol}
                onChange={(e) =>
                  updateSettings({ ...settings, currencySymbol: e.target.value })
                }
                className="w-20 px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
              />
              <input
                type="text"
                value={settings.currencyCode}
                onChange={(e) =>
                  updateSettings({ ...settings, currencyCode: e.target.value })
                }
                className="flex-1 px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm font-mono-code"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Farm Address</span>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => updateSettings({ ...settings, address: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="text-xs font-semibold uppercase text-[#20392D]">
            Delivery PIN Codes / Areas (comma separated)
          </span>
          <input
            type="text"
            value={areasInput}
            onChange={(e) => {
              setAreasInput(e.target.value);
              updateSettings({
                ...settings,
                deliveryAreas: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              });
            }}
            className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm font-mono-code text-xs"
          />
        </label>

        <label className="block text-sm">
          <span className="text-xs font-semibold uppercase text-[#20392D]">Delivery Notes</span>
          <textarea
            rows={2}
            value={settings.deliveryNotes}
            onChange={(e) => updateSettings({ ...settings, deliveryNotes: e.target.value })}
            className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />
        </label>
      </div>

      {/* Demo Data Reset */}
      <div className="bg-[#FAF8F2] border border-[#20392D]/20 p-5 rounded-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[#22241F]">Demo Persistence &amp; Reset</h3>
          <p className="text-xs text-[#22241F]/70 mt-0.5">
            All changes are stored locally in browser `localStorage` and `IndexedDB`. Reset anytime before a new client walkthrough.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {resetDone && (
            <span className="text-xs font-semibold text-[#20392D]">Demo data restored.</span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold uppercase tracking-[0.1em] rounded-sm cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
