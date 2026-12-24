import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Lock,
  Package,
  Percent,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminPricingTab } from '../components/admin/AdminPricingTab';
import { AdminPromotionsTab } from '../components/admin/AdminPromotionsTab';
import { AdminInventoryTab } from '../components/admin/AdminInventoryTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminContentTab } from '../components/admin/AdminContentTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';

const ADMIN_SESSION_KEY = 'ff_demo_admin_entered';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'pricing', label: 'Price Management', icon: IndianRupee },
  { id: 'promotions', label: 'Discounts', icon: Percent },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders & Enquiries', icon: ClipboardList },
  { id: 'content', label: 'Farm & Story', icon: FileText },
  { id: 'settings', label: 'Store Settings', icon: Settings },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function AdminPage() {
  const { state } = useStore();
  const [enteredDemo, setEnteredDemo] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const enterDemo = () => {
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setEnteredDemo(true);
  };

  const lockDemo = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setEnteredDemo(false);
  };

  // Explicit Frontend Demo Access Screen (never fakes production authentication)
  if (!enteredDemo) {
    return (
      <main className="min-h-screen bg-[#F5F2E9] text-[#22241F] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white border border-[#20392D]/18 p-7 sm:p-8 rounded-sm shadow-sm space-y-6">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D69A36]">
              Frontend Demo Operations Console
            </p>
            <h1 className="font-editorial text-3xl leading-tight">
              {state.settings.brandName} Admin
            </h1>
            <p className="text-xs sm:text-sm text-[#22241F]/70 leading-relaxed">
              This is an explicitly labelled demo access gate. Changes to prices, inventory, discounts, orders, and farm copy save locally in your browser&apos;s{' '}
              <code className="text-xs bg-[#F5F2E9] px-1">localStorage</code> and{' '}
              <code className="text-xs bg-[#F5F2E9] px-1">IndexedDB</code> (no backend server).
            </p>
          </div>

          <div className="bg-[#FAF8F2] border border-[#20392D]/12 p-4 rounded-sm text-xs text-[#22241F]/75 space-y-1.5">
            <p className="font-semibold text-[#20392D]">Included in Console:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Live unit, dozen, tray, crate, kg &amp; bulk-tier price editor</li>
              <li>Product &amp; category visibility controls with image uploads</li>
              <li>Order status pipeline &amp; local demo order tracking</li>
              <li>Brand, WhatsApp routing &amp; farm content editor</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={enterDemo}
              className="w-full py-3.5 px-5 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm transition-colors cursor-pointer"
            >
              Enter Demo Admin Console
            </button>
            <Link
              to="/"
              className="w-full inline-flex items-center justify-center py-2.5 text-xs font-medium text-[#22241F]/70 hover:text-[#20392D]"
            >
              ← Return to Customer Storefront
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#22241F] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#20392D] text-[#F5F2E9] shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#A4AD91]/20">
        <div>
          <div className="px-5 py-5 border-b border-[#F5F2E9]/12 flex items-center justify-between">
            <div>
              <p className="font-editorial text-lg font-semibold leading-none">
                {state.settings.brandName}
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#D69A36] mt-1.5">
                Demo Operations
              </p>
            </div>
            <button
              type="button"
              onClick={lockDemo}
              title="Exit Admin Demo Screen"
              className="p-1.5 text-[#F5F2E9]/65 hover:text-[#F5F2E9] rounded-sm cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col overflow-x-auto no-scrollbar p-2 lg:p-3 gap-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F5F2E9] text-[#22241F] font-semibold'
                      : 'text-[#F5F2E9]/80 hover:bg-[#F5F2E9]/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#20392D]' : 'text-[#D69A36]'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#F5F2E9]/12 space-y-3">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs font-semibold uppercase tracking-[0.1em] rounded-sm transition-colors"
          >
            View Storefront
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Demo Notice & Header */}
        <header className="bg-white border-b border-[#20392D]/12 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-2xl font-semibold text-[#22241F]">
              {activeMeta.label}
            </h1>
            <p className="text-xs text-[#22241F]/65 flex items-center gap-1.5 mt-0.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#D69A36]" />
              Demo Mode: Data persists locally in your browser (`localStorage` &amp; `IndexedDB`) — not connected to a backend server.
            </p>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#20392D] text-[#F5F2E9] text-xs font-semibold rounded-sm"
            >
              Storefront <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="p-5 sm:p-8 flex-1 overflow-y-auto">
          {activeTab === 'overview' && (
            <AdminOverviewTab onNavigateTab={(t) => setActiveTab(t as TabId)} />
          )}
          {activeTab === 'products' && <AdminProductsTab />}
          {activeTab === 'pricing' && <AdminPricingTab />}
          {activeTab === 'promotions' && <AdminPromotionsTab />}
          {activeTab === 'inventory' && <AdminInventoryTab />}
          {activeTab === 'orders' && <AdminOrdersTab />}
          {activeTab === 'content' && <AdminContentTab />}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
}
