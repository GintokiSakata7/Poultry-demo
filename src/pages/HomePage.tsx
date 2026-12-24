import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageCircle, Quote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EggJourneySection } from '../components/EggJourneySection';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const { state, buildDirectWhatsAppUrl } = useStore();
  const { content, categories, products, settings } = state;

  const activeCategories = categories.filter((c) => c.enabled);
  const featuredProducts = products.filter((p) => p.enabled && p.featured).slice(0, 4);
  const fallbackProducts =
    featuredProducts.length > 0
      ? featuredProducts
      : products.filter((p) => p.enabled).slice(0, 4);

  const quickWhatsApp = buildDirectWhatsAppUrl(
    `Hello ${settings.brandName}, I saw your storefront demo and would like to enquire about fresh eggs or poultry.`
  );

  return (
    <main className="bg-[#F5F2E9] text-[#22241F] editorial-grain">
      {/* B + D. Unified Hero -> Continuous 3D Egg Journey (Zero seam between nest hero and 3D story) */}
      <EggJourneySection />

      {/* C. Quick Trust Indicators (Grounded & Configurable — Placed cleanly below the Egg Journey) */}
      <section
        aria-label="Farm Trust Indicators"
        className="border-y border-[#20392D]/12 bg-[#EFEAD9]"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 py-8 sm:py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {content.trustIndicators.map((item) => (
              <div
                key={item.id}
                className="border-l-2 border-[#D69A36] pl-4 space-y-1"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#20392D]/70">
                  {item.eyebrow}
                </p>
                <h2 className="font-editorial text-lg font-medium text-[#22241F]">
                  {item.title}
                </h2>
                <p className="text-xs text-[#22241F]/72 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Explore the Collection (Asymmetric Editorial Grid — Distinct Compositions) */}
      <section className="py-14 md:py-20 lg:py-28 px-5 sm:px-8 lg:px-14 border-b border-[#20392D]/12">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-12 lg:mb-14">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D] mb-3">
                Explore the Collection
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                Every shell, cut, and flock — gathered by order.
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#20392D] border-b border-[#20392D] pb-1 hover:text-[#D69A36] hover:border-[#D69A36] transition-colors self-start"
            >
              View Full Catalogue
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeCategories.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
              {activeCategories.map((cat, idx) => {
                // Asymmetric editorial rhythm across 6 categories
                const spanClasses =
                  idx === 0
                    ? 'md:col-span-7 min-h-[210px] sm:min-h-[260px] md:min-h-[340px] lg:min-h-[420px]'
                    : idx === 1
                      ? 'md:col-span-5 min-h-[210px] sm:min-h-[260px] md:min-h-[340px] lg:min-h-[420px]'
                      : idx === 2
                        ? 'md:col-span-4 min-h-[200px] sm:min-h-[240px] md:min-h-[300px]'
                        : idx === 3
                          ? 'md:col-span-4 min-h-[200px] sm:min-h-[240px] md:min-h-[300px]'
                          : idx === 4
                            ? 'md:col-span-4 min-h-[200px] sm:min-h-[240px] md:min-h-[300px]'
                            : 'md:col-span-12 min-h-[200px] sm:min-h-[240px] md:min-h-[260px]';

                return (
                  <Link
                    key={cat.id}
                    to={cat.routePath}
                    className={`group relative overflow-hidden rounded-sm border border-[#20392D]/14 bg-[#22241F] ${spanClasses}`}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover photo-warm group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#161914]/90 via-[#161914]/35 to-transparent"
                    />
                    <div className="relative z-10 h-full p-5 sm:p-6 md:p-8 flex flex-col justify-end text-[#F5F2E9]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D69A36] mb-1.5">
                        {cat.eyebrow}
                      </p>
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-2xl sm:text-3xl leading-tight">
                            {cat.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#E3DEC9]/85 mt-1.5 max-w-md">
                            {cat.description}
                          </p>
                        </div>
                        <span className="shrink-0 w-9 h-9 rounded-sm border border-[#F5F2E9]/35 flex items-center justify-center group-hover:bg-[#D69A36] group-hover:border-[#D69A36] group-hover:text-[#22241F] transition-colors">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* F. Featured Products (Editorial Showcase Grid) */}
      <section className="py-14 md:py-20 lg:py-28 px-5 sm:px-8 lg:px-14 bg-[#F5F2E9]">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D] mb-3">
                Morning Selection · Editable Demo Pricing
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                Featured from the farm bench.
              </h2>
            </div>
            <p className="text-xs text-[#22241F]/65 max-w-sm leading-relaxed">
              Select a pack count or weight directly below. Sample prices and bulk tiers update live when edited in the Admin Console.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {fallbackProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* G. Our Farm / Our Story + Milestones */}
      <section
        id="our-farm"
        className="py-20 lg:py-28 px-5 sm:px-8 lg:px-14 bg-[#EFEAD9] border-y border-[#20392D]/12"
      >
        <div className="max-w-[1380px] mx-auto space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D]">
                {content.farmIntroEyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                {content.farmIntroHeadline}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-[#22241F]/80 leading-relaxed">
                {content.farmIntroParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
                >
                  Shop Today&apos;s Lay
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-sm overflow-hidden border border-[#20392D]/15 shadow-sm">
                <img
                  src={content.farmStoryImage}
                  alt="Morning free-range hens foraging outside timber coops on pasture grass"
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover photo-warm"
                />
                <div className="px-4 py-2.5 bg-[#FAF8F2] border-t border-[#20392D]/10 flex items-center justify-between text-[11px] text-[#22241F]/70">
                  <span>Pasture Timber Houses · Morning Foraging</span>
                  <span className="font-mono-code">Editable in Admin</span>
                </div>
              </div>
            </div>
          </div>

          {/* Farm Milestones Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#20392D]/14">
            {content.milestones.map((m) => (
              <div key={m.id} className="bg-[#FAF8F2] border border-[#20392D]/12 p-6 rounded-sm">
                <p className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[#D69A36] mb-2">
                  {m.phase}
                </p>
                <h3 className="font-editorial text-xl font-medium mb-2">{m.title}</h3>
                <p className="text-sm text-[#22241F]/75 leading-relaxed">{m.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* H. Quality & Handling Process (Collection -> Inspection -> Sorting -> Packing -> Dispatch) */}
      <section className="py-14 md:py-20 lg:py-28 px-5 sm:px-8 lg:px-14 bg-[#F5F2E9]">
        <div className="max-w-[1380px] mx-auto">
          <div className="max-w-2xl mb-8 md:mb-12 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D] mb-2 md:mb-3">
                Quality &amp; Handling Chain
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                Collection to dispatch, without shortcuts.
              </h2>
            </div>
            <span className="sm:hidden text-[10px] font-mono-code uppercase tracking-[0.14em] text-[#20392D]/65 shrink-0">
              Swipe →
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-5 px-5 pb-2 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-5">
            {content.processSteps.map((step) => (
              <article
                key={step.id}
                className="w-[76vw] shrink-0 snap-start sm:w-auto bg-[#FAF8F2] border border-[#20392D]/14 rounded-sm overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE4D3]">
                  <img
                    src={step.image}
                    alt={`${step.title} step`}
                    loading="lazy"
                    className="w-full h-full object-cover photo-warm"
                  />
                  <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#22241F]/85 text-[#F5F2E9] font-mono-code text-[11px] rounded-sm">
                    {step.stepNumber}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-xl font-medium mb-1.5">{step.title}</h3>
                    <p className="text-xs text-[#22241F]/75 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  <p className="pt-2.5 border-t border-[#20392D]/10 text-[10px] font-mono-code text-[#20392D]/75">
                    {step.batchNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* I. People Behind the Farm */}
      <section
        id="our-story"
        className="py-20 lg:py-24 px-5 sm:px-8 lg:px-14 bg-[#EFEAD9] border-t border-[#20392D]/12"
      >
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D] mb-3">
                People Behind the Farm
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
                Real stewards, never anonymous crates.
              </h2>
            </div>
            <p className="text-xs text-[#22241F]/65 max-w-sm">
              Demo team role profiles below can be updated with real team names, photographs, and duties directly inside the Admin Console.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.teamMembers.map((member) => (
              <article
                key={member.id}
                className="bg-[#FAF8F2] border border-[#20392D]/14 rounded-sm overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EAE4D3]">
                  <img
                    src={member.image}
                    alt={member.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top photo-warm"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D69A36] mb-1">
                    {member.role}
                  </p>
                  <h3 className="font-editorial text-xl font-medium mb-2">{member.name}</h3>
                  <p className="text-xs sm:text-sm text-[#22241F]/75 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* J. Bulk Supply Contrast Section (Deep Forest Editorial Band) */}
      <section className="py-20 lg:py-28 px-5 sm:px-8 lg:px-14 bg-[#20392D] text-[#F5F2E9]">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <img
              src={content.bulkSectionImage}
              alt="30-egg pulp trays packed inside ventilated kraft bulk crates"
              loading="lazy"
              className="w-full aspect-[16/10] object-cover rounded-sm border border-[#F5F2E9]/15"
            />
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D69A36]">
              {content.bulkSectionEyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
              {content.bulkSectionHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#E3DEC9]/85 leading-relaxed max-w-xl">
              {content.bulkSectionBody}
            </p>

            <div className="flex flex-wrap gap-2 text-xs text-[#E3DEC9]">
              {[
                'Restaurants & Cafes',
                'Artisan Bakeries',
                'Hotels & Hostels',
                'Neighborhood Retailers',
                'Catering Kitchens',
              ].map((buyer) => (
                <span
                  key={buyer}
                  className="px-3 py-1.5 border border-[#F5F2E9]/20 bg-[#F5F2E9]/5 rounded-sm"
                >
                  {buyer}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/bulk-order"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
              >
                DISCUSS BULK SUPPLY
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* K. Customer Trust (Explicitly Identifiable Sample Demo Feedback) */}
      <section className="py-14 md:py-20 lg:py-24 px-5 sm:px-8 lg:px-14 bg-[#F5F2E9] border-b border-[#20392D]/12">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D] mb-2 md:mb-3">
                Kitchen Notes · Sample Demo Content
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl leading-tight">
                Trusted by kitchens &amp; bakers.
              </h2>
            </div>
            <span className="inline-flex px-3 py-1 text-[11px] font-mono-code bg-[#EFEAD9] border border-[#20392D]/15 text-[#20392D] rounded-sm self-start">
              Sample reviews shown · Replace with verified customer feedback in Admin
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-5 px-5 pb-2 no-scrollbar md:mx-0 md:px-0 md:pb-0 md:overflow-visible md:grid md:grid-cols-3 md:gap-6">
            {content.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="w-[82vw] shrink-0 snap-start md:w-auto bg-[#FAF8F2] border border-[#20392D]/14 p-5 md:p-6 rounded-sm flex flex-col justify-between gap-5 md:gap-6"
              >
                <div>
                  <Quote className="w-5 h-5 text-[#D69A36] mb-3" />
                  <p className="font-editorial text-lg leading-relaxed text-[#22241F]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-4 border-t border-[#20392D]/10">
                  <p className="text-sm font-semibold text-[#22241F]">{t.author}</p>
                  <p className="text-xs text-[#22241F]/65 mt-0.5">{t.context}</p>
                  <p className="text-[11px] font-mono-code text-[#20392D] mt-1">
                    {t.productBought}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* L. Final CTA Band */}
      <section className="py-20 lg:py-24 px-5 sm:px-8 lg:px-14 bg-[#EFEAD9]">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#20392D]">
            {settings.brandName} · Ready for Today&apos;s Table
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em]">
            {content.finalCtaHeadline}
          </h2>
          <p className="text-sm sm:text-base text-[#22241F]/75 max-w-2xl mx-auto leading-relaxed">
            {content.finalCtaSubtext}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#20392D] hover:bg-[#2B4B3B] text-[#F5F2E9] text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
            >
              Explore Full Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={quickWhatsApp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
