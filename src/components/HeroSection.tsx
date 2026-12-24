import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function HeroSection() {
  const { state } = useStore();
  const { content } = state;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [stage, setStage] = useState<'nest' | 'laid' | 'egg'>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'laid'
      : 'nest'
  );
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerIdsRef = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setStage('laid');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const runNestSequence = () => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
    setStage('nest');
    const t1 = window.setTimeout(() => setStage('laid'), 2400);
    const t2 = window.setTimeout(() => setStage('egg'), 6200);
    timerIdsRef.current = [t1, t2];
  };

  useEffect(() => {
    if (prefersReducedMotion) return;
    const t1 = window.setTimeout(() => setStage('laid'), 2400);
    const t2 = window.setTimeout(() => setStage('egg'), 6200);
    timerIdsRef.current = [t1, t2];
    return () => {
      timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [prefersReducedMotion]);

  // Subtle golden morning dust motes drifting in the nest light beam
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 28 }, () => ({
      x: 0.38 + Math.random() * 0.6,
      y: Math.random(),
      r: 0.8 + Math.random() * 2.1,
      vx: -0.00012 + Math.random() * 0.00024,
      vy: -0.00025 - Math.random() * 0.00035,
      alpha: 0.16 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.04) {
          m.y = 1.04;
          m.x = 0.38 + Math.random() * 0.6;
        }
        if (m.x < 0.3) m.x = 0.96;
        if (m.x > 0.98) m.x = 0.32;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0014 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 206, 126, ${m.alpha * twinkle})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      aria-label="Field and Flock Hero"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#181B17] text-[#F5F2E9] flex items-end lg:items-center"
    >
      {/* Continuous 3-Plate Photorealistic Nest Sequence */}
      <div className="absolute inset-0 pointer-events-none select-none">
        {/* Plate 1: Hen calmly nestled in morning cedar straw */}
        <img
          src="/assets/hero/hero-hen-nest-1.jpg"
          alt="Heritage brown hen nestled in sunlit golden straw inside a cedar nest box"
          className={`absolute inset-0 w-full h-full object-cover object-[72%_48%] sm:object-center transition-all duration-[1800ms] ease-out ${
            stage === 'nest' ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-[1.05]'
          }`}
        />

        {/* Plate 2: Exact same hen rising gently to reveal the single freshly laid egg */}
        <img
          src="/assets/hero/hero-hen-nest-2.jpg"
          alt="The same heritage hen stepping beside a single freshly laid speckled brown egg in golden straw"
          className={`absolute inset-0 w-full h-full object-cover object-[70%_50%] sm:object-center transition-all duration-[1900ms] ease-out ${
            stage === 'laid' ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-[1.06]'
          }`}
        />

        {/* Plate 3: Macro push-in onto that exact egg resting in the straw hollow */}
        <img
          src="/assets/hero/hero-egg-closeup.jpg"
          alt="Close-up of the single warm speckled brown farm egg resting in sunlit straw"
          className={`absolute inset-0 w-full h-full object-cover object-[66%_52%] sm:object-center transition-all duration-[2100ms] ease-out ${
            stage === 'egg' ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-[1.08]'
          }`}
        />

        {/* Warm sunlight dust motes */}
        <canvas
          ref={particleCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
        />

        {/* Deliberate Editorial Contrast Scrim — strong on left/bottom text zone, clear over hen & egg */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#161914]/92 via-[#161914]/55 to-transparent lg:bg-gradient-to-r lg:from-[#161914]/92 lg:via-[#161914]/60 lg:to-transparent"
        />
        {/* Subtle bottom-edge feather so Hero transitions cleanly into the 3D Egg Journey nest */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#181915]"
        />
      </div>

      {/* Editorial Foreground Content */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 pt-24 pb-10 sm:pt-28 sm:pb-14 lg:py-24">
        <div className="max-w-[600px]">
          <div className="flex items-center gap-3 mb-4 sm:mb-5">
            <span className="inline-block h-[1px] w-7 sm:w-8 bg-[#D69A36]" />
            <p className="text-[10px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#E6D4B0]">
              {content.heroEyebrow}
            </p>
          </div>

          <h1 className="font-editorial text-[2.35rem] sm:text-[3.75rem] lg:text-[4.6rem] leading-[1.04] tracking-[-0.025em] font-medium text-[#F5F2E9] mb-4 sm:mb-6">
            {content.heroHeadline}
          </h1>

          <p className="font-ui text-sm sm:text-lg leading-relaxed text-[#E3DEC9] max-w-[490px] mb-7 sm:mb-9">
            {content.heroSubheadline}
          </p>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4 mb-7 sm:mb-10">
            <a
              href="#egg-journey"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-colors rounded-sm"
            >
              {content.heroPrimaryCta}
              <ArrowRight className="w-4 h-4" />
            </a>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#F5F2E9]/45 hover:border-[#F5F2E9] hover:bg-[#F5F2E9]/10 text-[#F5F2E9] text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-colors rounded-sm"
            >
              {content.heroSecondaryCta}
            </Link>
          </div>

          {/* Interactive Nest Moment Stage Indicator & Scroll Prompt */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#F5F2E9]/15 max-w-[490px]">
            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#A4AD91]">
                Nest Moment
              </span>
              <div className="flex items-center gap-1.5" role="group" aria-label="Hero nest stages">
                {(['nest', 'laid', 'egg'] as const).map((s, idx) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      timerIdsRef.current.forEach((id) => window.clearTimeout(id));
                      setStage(s);
                    }}
                    className={`px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase rounded-sm transition-colors cursor-pointer ${
                      stage === s
                        ? 'bg-[#F5F2E9] text-[#22241F] font-semibold'
                        : 'bg-[#F5F2E9]/10 text-[#F5F2E9]/70 hover:bg-[#F5F2E9]/20'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
                {!prefersReducedMotion && (
                  <button
                    type="button"
                    onClick={runNestSequence}
                    title="Replay nest sequence"
                    className="p-1.5 text-[#F5F2E9]/70 hover:text-[#D69A36] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <a
              href="#egg-journey"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#E6D4B0] hover:text-[#D69A36] transition-colors"
            >
              <span>Follow this egg</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
