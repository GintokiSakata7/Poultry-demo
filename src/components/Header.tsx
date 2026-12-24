import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

export function Header() {
  const { cartSummary, setIsCartOpen, formatPrice } = useStore();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuKey, setMobileMenuKey] = useState<string | null>(null);
  const currentKey = `${location.pathname}${location.hash}`;
  const mobileOpen = mobileMenuKey === currentKey;

  const isHome = location.pathname === '/';
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isAdmin) {
    return null;
  }

  const useDarkOverlayHeader = isHome && !scrolled && !mobileOpen;

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Our Farm', to: '/#our-farm' },
    { label: 'Our Story', to: '/#our-story' },
    { label: 'Bulk Supply', to: '/bulk-order' },
  ];

  const handleNavClick = (to: string) => {
    if (to.startsWith('/#')) {
      const targetId = to.slice(2);
      if (location.pathname === '/') {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
    setMobileMenuKey(null);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          useDarkOverlayHeader
            ? 'bg-transparent text-[#F5F2E9] border-b border-transparent'
            : 'bg-[#F5F2E9]/95 backdrop-blur-md text-[#22241F] border-b border-[#20392D]/12 shadow-[0_1px_0_rgba(32,57,45,0.06)]'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Link to="/" aria-label="Home" className="shrink-0">
            <BrandMark light={useDarkOverlayHeader} />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : !item.to.includes('#') && location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className={`text-[13px] font-medium tracking-[0.06em] uppercase transition-colors relative py-1 ${
                    useDarkOverlayHeader
                      ? active
                        ? 'text-[#D69A36]'
                        : 'text-[#F5F2E9]/90 hover:text-[#D69A36]'
                      : active
                        ? 'text-[#20392D] font-semibold'
                        : 'text-[#22241F]/80 hover:text-[#20392D]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#D69A36]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/admin"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase rounded-sm border transition-colors ${
                useDarkOverlayHeader
                  ? 'border-[#F5F2E9]/25 text-[#F5F2E9]/85 hover:bg-[#F5F2E9]/10'
                  : 'border-[#20392D]/20 text-[#20392D]/80 hover:bg-[#20392D]/5'
              }`}
              title="Open Store Admin Console (Demo)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open cart (${cartSummary.totalItemsCount} items)`}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-[0.08em] uppercase rounded-sm transition-colors cursor-pointer ${
                useDarkOverlayHeader
                  ? 'bg-[#D69A36] text-[#22241F] hover:bg-[#E1A846]'
                  : 'bg-[#20392D] text-[#F5F2E9] hover:bg-[#2B4B3B]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span
                className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-sm tabular-nums ${
                  useDarkOverlayHeader
                    ? 'bg-[#22241F] text-[#F5F2E9]'
                    : 'bg-[#D69A36] text-[#22241F]'
                }`}
              >
                {cartSummary.totalItemsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuKey(mobileOpen ? null : currentKey)}
              aria-label="Toggle mobile menu"
              className={`lg:hidden p-2 rounded-sm border cursor-pointer ${
                useDarkOverlayHeader
                  ? 'border-[#F5F2E9]/30 text-[#F5F2E9]'
                  : 'border-[#20392D]/20 text-[#22241F]'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#F5F2E9] text-[#22241F] border-t border-[#20392D]/15 px-5 py-6 shadow-xl">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className="py-3 px-2 text-base font-editorial border-b border-[#20392D]/10 flex items-center justify-between hover:text-[#20392D]"
                >
                  <span>{item.label}</span>
                  <span className="text-xs uppercase tracking-[0.14em] text-[#A4AD91]">→</span>
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileMenuKey(null)}
                className="mt-4 inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#20392D]/25 text-xs font-semibold tracking-[0.12em] uppercase text-[#20392D] rounded-sm"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Open Demo Admin Panel
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom Cart Pill on Shop & Product Pages when basket has items */}
      {cartSummary.totalItemsCount > 0 &&
        (location.pathname.startsWith('/shop') ||
          location.pathname.startsWith('/product')) && (
        <div className="md:hidden fixed bottom-4 inset-x-4 z-30 pointer-events-none">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="pointer-events-auto w-full flex items-center justify-between px-4 py-3.5 bg-[#20392D] text-[#F5F2E9] rounded-sm shadow-xl border border-[#D69A36]/40 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#D69A36]" />
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                {cartSummary.totalItemsCount} {cartSummary.totalItemsCount === 1 ? 'Pack' : 'Packs'} in Basket
              </span>
            </div>
            <span className="text-sm font-bold text-[#D69A36] tabular-nums">
              {formatPrice(cartSummary.estimatedTotal)} →
            </span>
          </button>
        </div>
      )}
    </>
  );
}
