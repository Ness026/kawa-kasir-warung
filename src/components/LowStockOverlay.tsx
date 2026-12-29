import type { Product } from '../types';

interface LowStockOverlayProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onQuickRestock: (productId: string, amount: number) => void;
}

export function LowStockOverlay({
  isOpen,
  products,
  onClose,
  onQuickRestock,
}: LowStockOverlayProps) {
  if (!isOpen) return null;

  const lowItems = products.filter((p) => p.stock <= p.minStock);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[1050px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#fff7ed] border-b border-[#fed7aa] px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          <p className="font-bold text-[13px] sm:text-[15px] text-[#9a3412]">
            🔔 Segera buat Purchase Order (PO) ke Supplier agar operasional kasir KAWA tidak
            terganggu.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#fed7aa] text-[#9a3412] font-bold text-sm hover:bg-[#ffedd5] cursor-pointer shrink-0"
          >
            Tutup ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {lowItems.length === 0 ? (
            <div className="py-12 text-center text-[#64748b] font-semibold">
              Semua stok barang dalam kondisi aman! 🎉
            </div>
          ) : (
            <>
              {/* Mobile Card List (< md) */}
              <div className="md:hidden space-y-3">
                {lowItems.map((item) => {
                  const deficitPct = Math.min(
                    99,
                    Math.max(10, Math.round((1 - item.stock / item.minStock) * 100))
                  );
                  const isCritical = item.stock <= 3;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#e2e8f0] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-[15px] text-[#0f172a]">{item.name}</div>
                          <div className="text-[12px] text-[#64748b] font-mono-num mt-0.5">
                            SKU: {item.sku} • {item.category}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                            isCritical
                              ? 'bg-[#fee2e2] text-[#b91c1c]'
                              : 'bg-[#ffedd5] text-[#c2410c]'
                          }`}
                        >
                          {isCritical ? `KRITIS (${deficitPct}%)` : 'MENIPIS'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-[#dc2626] font-bold font-mono-num">
                          Sisa: {item.stock} {item.unit}
                        </span>
                        <span className="text-[#475569] font-semibold font-mono-num">
                          Min: {item.minStock} {item.unit}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickRestock(item.id, 15)}
                        className="w-full min-h-[44px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[13px] cursor-pointer"
                      >
                        Pesan (+15)
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (md+) */}
              <div className="hidden md:block rounded-2xl border border-[#e2e8f0] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[12px] font-bold text-[#64748b] uppercase tracking-wider">
                      <th className="py-4 px-5">PRODUK / BAHAN BAKU</th>
                      <th className="py-4 px-5">SISA STOK</th>
                      <th className="py-4 px-5">MIN. STOK</th>
                      <th className="py-4 px-5">STATUS</th>
                      <th className="py-4 px-5 text-right">AKSI CEPAT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0]">
                    {lowItems.map((item) => {
                      const deficitPct = Math.min(
                        99,
                        Math.max(10, Math.round((1 - item.stock / item.minStock) * 100))
                      );
                      const isCritical = item.stock <= 3;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="py-4 px-5">
                            <div className="font-bold text-[15px] text-[#0f172a]">{item.name}</div>
                            <div className="text-[12px] text-[#64748b] mt-0.5 font-mono-num">
                              SKU: {item.sku} • {item.category}
                            </div>
                          </td>
                          <td className="py-4 px-5 font-bold text-[15px] text-[#dc2626] font-mono-num whitespace-nowrap">
                            {item.stock} {item.unit}
                          </td>
                          <td className="py-4 px-5 font-semibold text-[14px] text-[#475569] font-mono-num whitespace-nowrap">
                            {item.minStock} {item.unit}
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                                isCritical
                                  ? 'bg-[#fee2e2] text-[#b91c1c]'
                                  : 'bg-[#ffedd5] text-[#c2410c]'
                              }`}
                            >
                              {isCritical ? `KRITIS (${deficitPct}%)` : 'MENIPIS'}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onQuickRestock(item.id, 15)}
                              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[13px] transition-colors cursor-pointer"
                            >
                              Pesan (+15)
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
