interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'TUNGGU SEBENTAR...' }: LoadingScreenProps) {
  return (
    <div className="min-h-screen w-full bg-[#166534] flex flex-col items-center justify-center text-white select-none">
      <div className="flex items-center gap-4 mb-6">
        <img
          src="/assets/847dbe8ab50db878.svg"
          alt="KAWA"
          className="w-16 h-16 brightness-0 invert"
        />
        <span className="font-bold text-4xl tracking-tight">KAWA</span>
      </div>
      <div className="w-10 h-10 border-4 border-white/25 border-t-[#86efac] rounded-full animate-spin mb-5" />
      <p className="font-bold text-xl tracking-widest text-[#e2e8f0] uppercase">
        {message}
      </p>
    </div>
  );
}
