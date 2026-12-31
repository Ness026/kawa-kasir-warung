import { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ClipboardCheck,
  History,
  ScanBarcode,
  Send,
  Tag,
} from 'lucide-react';
import { BarcodeSvg } from '../components/BarcodeSvg';
import { formatRp } from '../data/mockData';
import type { Product, StaffSession, StockMutation } from '../types';

interface GudangScreenProps {
  session: StaffSession;
  products: Product[];
  mutations: StockMutation[];
  onRestock: (info: {
    productId: string;
    qty: number;
    supplier: string;
    costPrice: number;
    note: string;
  }) => void;
  onSubmitPo: (productId: string, qty: number, supplier: string) => void;
  onOpname: (productId: string, actualStock: number, reason: string) => void;
  onOpenScanner: () => void;
  onOpenPrintLabels?: (productId?: string | null) => void;
}

export function GudangScreen({
  session,
  products,
  mutations,
  onRestock,
  onSubmitPo,
  onOpname,
  onOpenScanner,
  onOpenPrintLabels,
}: GudangScreenProps) {
  const [tab, setTab] = useState<'masuk' | 'opname' | 'mutasi'>('masuk');

  // Barang Masuk form
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [inQty, setInQty] = useState('12');
  const [supplier, setSupplier] = useState('PT Pangan Makmur Nusantara');
  const [costPrice, setCostPrice] = useState('13800');
  const [inNote, setInNote] = useState('Pengiriman rutin gudang');

  // Opname form
  const [opProdId, setOpProdId] = useState(products[0]?.id || '');
  const [actualStock, setActualStock] = useState(String(products[0]?.stock ?? 0));
  const [opReason, setOpReason] = useState('');

  // Mutation filter
  const [mutSearch, setMutSearch] = useState('');
  const [mutType, setMutType] = useState<'Semua' | StockMutation['type']>('Semua');

  const safeCount = products.filter((p) => p.stock > p.minStock).length;
  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
  const emptyCount = products.filter((p) => p.stock <= 0).length;
  const nearExpiryCount = products.filter((p) => p.expiryDate && p.expiryDate <= '2027-03-31').length;

  const opProduct = products.find((p) => p.id === opProdId) || products[0];
  const systemStock = opProduct?.stock ?? 0;
  const actualNum = Number(actualStock) || 0;
  const diff = actualNum - systemStock;

  const filteredMutations = useMemo(() => {
    const q = mutSearch.trim().toLowerCase();
    return mutations.filter((m) => {
      const matchType = mutType === 'Semua' || m.type === mutType;
      const matchQ =
        !q ||
        m.productName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.reason.toLowerCase().includes(q);
      return matchType && matchQ;
    });
  }, [mutations, mutSearch, mutType]);

  const handleInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = Number(inQty) || 0;
    if (!selectedProdId || q <= 0) return;
    onRestock({
      productId: selectedProdId,
      qty: q,
      supplier: supplier.trim() || 'Supplier Umum',
      costPrice: Number(costPrice) || 0,
      note: inNote.trim() || 'Barang masuk gudang',
    });
  };

  const handleOpnameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opProduct || !opReason.trim()) return;
    onOpname(opProduct.id, Math.max(0, actualNum), opReason.trim());
    setOpReason('');
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a]">
            Manajemen Gudang &amp; Stok Opname
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Petugas: <span className="font-bold text-[#166534]">{session.staffName}</span> • Kelola
            barang masuk, stok opname, dan mutasi barang.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {onOpenPrintLabels && (
            <button
              type="button"
              onClick={() => onOpenPrintLabels(null)}
              className="min-h-[46px] px-4 rounded-xl bg-white border border-[#166534] text-[#166534] font-bold text-[13px] inline-flex items-center gap-2 cursor-pointer"
            >
              <Tag className="w-4 h-4 shrink-0" />
              <span>Cetak Label Gudang</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[46px] px-5 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[14px] inline-flex items-center gap-2 cursor-pointer"
          >
            <ScanBarcode className="w-4 h-4 shrink-0" />
            <span>Scan Barcode Gudang (F2)</span>
          </button>
        </div>
      </div>

      {/* 4 Stock Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 shadow-2xs">
          <div className="text-[12px] font-bold text-[#166534]">STOK AMAN</div>
          <div className="font-mono-num text-[26px] font-bold text-[#0f172a] mt-1">
            {safeCount} Item
          </div>
        </div>
        <div className="bg-[#fff7ed] rounded-2xl border border-[#fed7aa] p-4 shadow-2xs">
          <div className="text-[12px] font-bold text-[#c2410c]">STOK MENIPIS</div>
          <div className="font-mono-num text-[26px] font-bold text-[#9a3412] mt-1">
            {lowCount} Item
          </div>
        </div>
        <div className="bg-[#fef2f2] rounded-2xl border border-[#fecaca] p-4 shadow-2xs">
          <div className="text-[12px] font-bold text-[#b91c1c]">STOK HABIS</div>
          <div className="font-mono-num text-[26px] font-bold text-[#991b1b] mt-1">
            {emptyCount} Item
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 shadow-2xs">
          <div className="text-[12px] font-bold text-[#475569]">DEKAT KEDALUWARSA</div>
          <div className="font-mono-num text-[26px] font-bold text-[#b45309] mt-1">
            {nearExpiryCount} Item
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'masuk' as const, label: 'Barang Masuk / Ajukan PO', icon: ArrowDownToLine },
          { id: 'opname' as const, label: 'Stok Opname', icon: ClipboardCheck },
          { id: 'mutasi' as const, label: 'Riwayat Mutasi Stok', icon: History },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-[13px] border inline-flex items-center gap-2 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#279141] border-[#279141] text-white'
                  : 'bg-white border-[#cbd5e1] text-[#334155]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Barang Masuk / PO */}
      {tab === 'masuk' && (
        <form
          onSubmit={handleInSubmit}
          className="bg-white rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 max-w-[760px] space-y-4 shadow-sm"
        >
          <h2 className="text-[18px] font-bold text-[#0f172a]">Input Barang Masuk / Restock</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Pilih Produk
              </label>
              <select
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stok: {p.stock} {p.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Jumlah Tambah (Qty)
              </label>
              <input
                type="number"
                min={1}
                required
                value={inQty}
                onChange={(e) => setInQty(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] font-mono-num font-bold text-sm outline-none focus:border-[#166534]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Supplier / Pemasok
              </label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Harga Beli Satuan (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] font-mono-num font-bold text-sm outline-none focus:border-[#166534]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">Catatan</label>
            <input
              type="text"
              value={inNote}
              onChange={(e) => setInNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-sm cursor-pointer"
            >
              ✓ Simpan Barang Masuk Langsung
            </button>
            <button
              type="button"
              onClick={() =>
                onSubmitPo(selectedProdId, Number(inQty) || 10, supplier.trim() || 'Supplier')
              }
              className="min-h-[46px] px-5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Ajukan PO Restock ke Supervisor</span>
            </button>
          </div>

          {(() => {
            const p = products.find((item) => item.id === selectedProdId);
            if (!p) return null;
            return (
              <div className="mt-4 pt-4 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#64748b]">
                    BARCODE PRODUK TERPILIH
                  </div>
                  <div className="font-bold text-sm text-[#0f172a]">{p.name}</div>
                </div>
                <BarcodeSvg value={p.barcode} height={34} width={1.4} fontSize={10} />
              </div>
            );
          })()}
        </form>
      )}

      {/* Tab 2: Stok Opname */}
      {tab === 'opname' && opProduct && (
        <form
          onSubmit={handleOpnameSubmit}
          className="bg-white rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 max-w-[760px] space-y-4 shadow-sm"
        >
          <h2 className="text-[18px] font-bold text-[#0f172a]">
            Stok Opname (Fisik vs Sistem)
          </h2>

          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">
              Pilih Produk
            </label>
            <select
              value={opProdId}
              onChange={(e) => {
                const nextId = e.target.value;
                setOpProdId(nextId);
                const found = products.find((p) => p.id === nextId);
                setActualStock(String(found?.stock ?? 0));
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.sku}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5">
              <div className="text-[11px] font-bold text-[#64748b]">STOK SISTEM</div>
              <div className="font-mono-num text-[22px] font-bold text-[#0f172a] mt-1">
                {systemStock} {opProduct.unit}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Stok Fisik Aktual
              </label>
              <input
                type="number"
                min={0}
                required
                value={actualStock}
                onChange={(e) => setActualStock(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl border-2 border-[#cbd5e1] font-mono-num font-bold text-[18px] outline-none focus:border-[#166534]"
              />
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                diff === 0
                  ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#166534]'
                  : 'bg-[#fff7ed] border-[#fed7aa] text-[#c2410c]'
              }`}
            >
              <div className="text-[11px] font-bold">SELISIH</div>
              <div className="font-mono-num text-[22px] font-bold mt-1">
                {diff > 0 ? `+${diff}` : diff} {opProduct.unit}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">
              Alasan Selisih / Catatan Opname (Wajib Diisi)
            </label>
            <input
              type="text"
              required
              value={opReason}
              onChange={(e) => setOpReason(e.target.value)}
              placeholder="Contoh: Kemasan bocor / salah hitung rak / sesuai audit fisik"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
          </div>

          <button
            type="submit"
            disabled={!opReason.trim()}
            className="min-h-[46px] px-6 rounded-xl bg-[#166534] hover:bg-[#15803d] disabled:bg-[#94a3b8] text-white font-bold text-sm cursor-pointer"
          >
            Simpan Hasil Stok Opname
          </button>
        </form>
      )}

      {/* Tab 3: Riwayat Mutasi */}
      {tab === 'mutasi' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-wrap gap-3">
            <input
              type="text"
              value={mutSearch}
              onChange={(e) => setMutSearch(e.target.value)}
              placeholder="Cari produk, SKU, atau alasan mutasi..."
              className="flex-1 min-w-[220px] min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
            <select
              value={mutType}
              onChange={(e) => setMutType(e.target.value as 'Semua' | StockMutation['type'])}
              className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] text-sm font-bold outline-none"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="MASUK">MASUK</option>
              <option value="KELUAR">KELUAR</option>
              <option value="OPNAME">OPNAME</option>
              <option value="RETUR">RETUR</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredMutations.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        m.type === 'MASUK'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : m.type === 'KELUAR'
                          ? 'bg-[#dbeafe] text-[#1d4ed8]'
                          : 'bg-[#fef3c7] text-[#b45309]'
                      }`}
                    >
                      {m.type}
                    </span>
                    <span className="font-bold text-[15px] text-[#0f172a] break-words">
                      {m.productName}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#64748b] mt-1 break-words">
                    {m.timestamp} • {m.actor} • {m.reason}
                    {m.costPrice ? ` • Harga Beli: ${formatRp(m.costPrice)}` : ''}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-mono-num font-bold text-[16px] ${
                      m.qtyChange >= 0 ? 'text-[#166534]' : 'text-[#dc2626]'
                    }`}
                  >
                    {m.qtyChange >= 0 ? `+${m.qtyChange}` : m.qtyChange}
                  </div>
                  <div className="font-mono-num text-[12px] text-[#64748b]">
                    Stok Akhir: {m.stockAfter}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
