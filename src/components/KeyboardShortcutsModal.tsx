interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'F1', desc: 'Fokus kolom pencarian produk (Kasir / Katalog)' },
  { key: 'F2', desc: 'Buka / Tutup pemindai Barcode & QR Kamera' },
  { key: 'F4', desc: 'Buka modal Pembayaran / Checkout' },
  { key: 'F8', desc: 'Buka Cetak Struk transaksi terakhir' },
  { key: 'Esc', desc: 'Tutup modal, overlay, atau drawer aktif' },
  { key: 'Enter', desc: 'Konfirmasi form atau aksi aktif' },
];

export function KeyboardShortcutsModal({ isOpen, onClose }: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[480px] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-[#0f172a]">
            Pintasan Keyboard Operasional
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pintasan keyboard"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#f1f5f9] text-[#334155] font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="divide-y divide-[#e2e8f0] border border-[#e2e8f0] rounded-xl overflow-hidden">
          {SHORTCUTS.map((s) => (
            <div
              key={s.key}
              className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
            >
              <span className="text-[13px] text-[#334155] font-medium">{s.desc}</span>
              <kbd className="px-2.5 py-1 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] font-mono-num text-[12px] font-bold text-[#166534] shrink-0">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
