interface KawaLogoProps {
  className?: string;
  size?: number;
}

export function KawaLogo({ className = '', size = 48 }: KawaLogoProps) {
  return (
    <div
      className={`rounded-2xl bg-[#279141] flex items-center justify-center shadow-sm shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="w-[62%] h-[62%]"
        aria-hidden="true"
      >
        <rect x="10" y="12" width="44" height="10" rx="4" fill="#ffffff" />
        <path
          d="M14 26h36v22a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V26Z"
          fill="#ffffff"
        />
        <rect x="25" y="34" width="14" height="18" rx="2" fill="#166534" />
      </svg>
    </div>
  );
}
