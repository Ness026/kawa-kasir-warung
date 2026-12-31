import { KawaLogo } from '../components/KawaLogo';

interface LoadingScreenProps {
  variant?: 'welcome' | 'loading';
  message?: string;
}

export function LoadingScreen({
  variant = 'loading',
  message,
}: LoadingScreenProps) {
  const displayMessage =
    message || (variant === 'welcome' ? 'Selamat Datang...' : 'TUNGGU SEBENTAR...');

  return (
    <div className="min-h-screen w-full bg-[#166534] flex flex-col items-center justify-center text-white select-none p-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
          <KawaLogo size={48} />
        </div>
        <div>
          <span className="font-bold text-4xl tracking-tight block leading-none">KAWA</span>
          <span className="text-xs font-bold text-[#86efac] tracking-widest">
            POINT OF SALE SYSTEM
          </span>
        </div>
      </div>
      <div className="w-10 h-10 border-4 border-white/25 border-t-[#86efac] rounded-full animate-spin mb-5" />
      <p className="font-bold text-xl tracking-wide text-[#e2e8f0] text-center">
        {displayMessage}
      </p>
    </div>
  );
}
