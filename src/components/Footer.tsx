import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { state, buildDirectWhatsAppUrl } = useStore();
  const { settings, categories } = state;
  const activeCategories = categories.filter((c) => c.enabled);

  const quickWaUrl = buildDirectWhatsAppUrl(
    `Hello ${settings.brandName}, I would like to enquire about today's fresh eggs and poultry packs.`
  );

  return (
    <footer className="bg-[#20392D] text-[#F5F2E9] border-t border-[#A4AD91]/20">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#F5F2E9]/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandMark light />
            <p className="font-editorial italic text-xl text-[#E6D4B0] leading-snug">
              {settings.tagline}
            </p>
            <p className="text-sm text-[#E3DEC9]/75 leading-relaxed max-w-sm">
              {settings.deliveryNotes}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Farm Desk
              </a>
              <Link
                to="/bulk-order"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#F5F2E9]/30 hover:border-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
              >
                Bulk Supply
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A4AD91] mb-4">
              Collection
            </p>
            <ul className="space-y-2.5 text-sm text-[#E3DEC9]/85">
              <li>
                <Link to="/shop" className="hover:text-[#D69A36] transition-colors">
                  All Products
                </Link>
              </li>
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <Link to={cat.routePath} className="hover:text-[#D69A36] transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Farm & Operations */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A4AD91] mb-4">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-[#E3DEC9]/85">
              <li>
                <Link to="/#egg-journey" className="hover:text-[#D69A36] transition-colors">
                  Egg Journey
                </Link>
              </li>
              <li>
                <Link to="/#our-farm" className="hover:text-[#D69A36] transition-colors">
                  Our Farm
                </Link>
              </li>
              <li>
                <Link to="/#our-story" className="hover:text-[#D69A36] transition-colors">
                  People &amp; Care
                </Link>
              </li>
              <li>
                <Link to="/bulk-order" className="hover:text-[#D69A36] transition-colors">
                  Wholesale Supply
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#D69A36] transition-colors">
                  Admin Dashboard (Demo)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Delivery Coverage */}
          <div className="lg:col-span-3 space-y-3 text-sm text-[#E3DEC9]/85">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A4AD91] mb-4">
              Farm Contact &amp; Coverage
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#D69A36] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#D69A36] shrink-0" />
              <span>{settings.phoneDisplay}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#D69A36] shrink-0" />
              <span>{settings.contactEmail}</span>
            </p>
            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#A4AD91] mb-1.5">
                Configured Delivery PINs
              </p>
              <div className="flex flex-wrap gap-1.5">
                {settings.deliveryAreas.map((area) => (
                  <span
                    key={area}
                    className="px-2 py-0.5 text-[11px] font-mono-code bg-[#F5F2E9]/10 border border-[#F5F2E9]/15 rounded-sm"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#E3DEC9]/65">
          <p>
            {settings.brandName} · Frontend Interactive Storefront &amp; Operations Demo (Local Browser Persistence)
          </p>
          <div className="flex items-center gap-5">
            <a
              href={settings.socialInstagram}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#D69A36]"
            >
              Instagram
            </a>
            <a
              href={settings.socialFacebook}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#D69A36]"
            >
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
