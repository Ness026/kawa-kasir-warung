import { Download } from 'lucide-react';

interface PwaInstallModalProps {
  isOpen: boolean;
  canPromptInstall: boolean;
  onPromptInstall: () => void;
  onClose: () => void;
}

export function PwaInstallModal({
  isOpen,
  canPromptInstall,
  onPromptInstall,
  onClose,
}: PwaInstallModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[540px] max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-[#0f172a]">
              Pasang Shortcut Aplikasi KAWA
            </h2>
            <p className="text-[13px] text-[#64748b] mt-1">
              Akses KAWA POS langsung dari layar utama HP atau desktop seperti aplikasi native.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan pasang aplikasi"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#f1f5f9] text-[#334155] font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {canPromptInstall && (
          <button
            type="button"
            onClick={onPromptInstall}
            className="w-full min-h-[48px] rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Pasang KAWA Sekarang (Browser Mendukung)</span>
          </button>
        )}

        <div className="space-y-3 text-[13px]">
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="font-bold text-[#166534] mb-1">
              1. Android (Google Chrome / Edge)
            </div>
            <p className="text-[#475569] leading-relaxed">
              Ketuk ikon titik tiga (⋮) di pojok kanan atas browser, lalu pilih{' '}
              <strong>&quot;Tambahkan ke Layar Utama&quot;</strong> atau{' '}
              <strong>&quot;Install App&quot;</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="font-bold text-[#166534] mb-1">2. iPhone / iPad (iOS Safari)</div>
            <p className="text-[#475569] leading-relaxed">
              Ketuk ikon <strong>Bagikan (Share ⬆)</strong> di bagian bawah layar Safari, gulir ke
              bawah, lalu ketuk <strong>&quot;Tambah ke Layar Utama&quot; (Add to Home Screen)</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="font-bold text-[#166534] mb-1">3. Desktop (Chrome / Edge)</div>
            <p className="text-[#475569] leading-relaxed">
              Klik ikon <strong>Install (⊕ / 🖥️)</strong> di sisi kanan address bar browser, lalu
              klik <strong>Pasang / Install</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
