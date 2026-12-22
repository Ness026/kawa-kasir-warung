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
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[1050px] overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#fff7ed] border-b border-[#fed7aa] px-6 py-4 flex items-center justify-between gap-4">
          <p className="font-bold text-[15px] text-[#9a3412]">
            🔔 Segera buat Purchase Order (PO) ke Supplier agar operasional kasir KAWA tidak
            terganggu.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-white border border-[#fed7aa] text-[#9a3412] font-bold text-sm hover:bg-[#ffedd5] cursor-pointer"
          >
            Tutup ✕
          </button>
        </div>

        {/* Table */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="rounded-2xl border border-[#e2e8f0] overflow-hidden">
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
                {lowItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-[#64748b] font-semibold">
                      Semua stok barang dalam kondisi aman! 🎉
                    </td>
                  </tr>
                ) : (
                  lowItems.map((item) => {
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
                        <td className="py-4 px-5 font-bold text-[15px] text-[#dc2626] font-mono-num">
                          {item.stock} {item.unit}
                        </td>
                        <td className="py-4 px-5 font-semibold text-[14px] text-[#475569] font-mono-num">
                          {item.minStock} {item.unit}
                        </td>
                        <td className="py-4 px-5">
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
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => onQuickRestock(item.id, 15)}
                            className="px-5 py-2 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[13px] transition-colors cursor-pointer"
                          >
                            Pesan (+15)
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
