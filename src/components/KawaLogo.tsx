interface KawaLogoProps {
  className?: string;
  size?: number;
}

export function KawaLogo({ className = '', size = 48 }: KawaLogoProps) {
  return (
    <img
      src="/assets/847dbe8ab50db878.svg"
      alt="KAWA Logo"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 ${className}`}
    />
  );
}
