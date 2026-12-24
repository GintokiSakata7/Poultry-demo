import { useStore } from '../context/StoreContext';

export function BrandMark({ light = false }: { light?: boolean }) {
  const { state } = useStore();
  const { brandName, logoUrl } = state.settings;

  if (logoUrl) {
    return (
      <div className="flex items-center gap-2.5">
        <img src={logoUrl} alt={brandName} className="h-8 w-auto object-contain" />
        <span
          className={`font-editorial text-lg font-semibold tracking-tight ${
            light ? 'text-[#F5F2E9]' : 'text-[#22241F]'
          }`}
        >
          {brandName}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 4C11.2 4 7 12.2 7 18.8C7 24.4 10.9 28 16 28C21.1 28 25 24.4 25 18.8C25 12.2 20.8 4 16 4Z"
          stroke={light ? '#F5F2E9' : '#20392D'}
          strokeWidth="1.75"
        />
        <circle cx="16" cy="19.5" r="4.5" fill="#D69A36" />
        <path
          d="M10.5 23.5C12.4 25.3 14.3 26.2 16 26.2"
          stroke={light ? '#A4AD91' : '#20392D'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-editorial text-lg sm:text-xl font-semibold tracking-[-0.02em] ${
          light ? 'text-[#F5F2E9]' : 'text-[#22241F]'
        }`}
      >
        {brandName}
      </span>
    </div>
  );
}
