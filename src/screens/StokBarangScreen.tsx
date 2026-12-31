import { useMemo, useState } from 'react';
import { formatRp } from '../data/mockData';
import type { Product } from '../types';

interface StokBarangScreenProps {
  products: Product[];
  onUpdateStock: (productId: string, newStock: number) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
}

const FILTERS = ['Semua', 'Sembako', 'Gas & Energi', 'Bumbu Dapur', 'Stok Menipis'] as const;

export function StokBarangScreen({
  products,
  onUpdateStock,
  onAddProduct,
}: StokBarangScreenProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('Semua');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockDelta, setStockDelta] = useState('10');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCat, setNewCat] = useState<Product['category']>('Sembako');
  const [newPrice, setNewPrice] = useState('15000');
  const [newStock, setNewStock] = useState('20');
  const [newUnit, setNewUnit] = useState('Pcs');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (filter === 'Semua') return true;
      if (filter === 'Stok Menipis') return p.stock <= p.minStock;
      return p.category === filter;
    });
  }, [products, search, filter]);

  const handleSaveStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const addVal = Number(stockDelta) || 0;
    onUpdateStock(editingProduct.id, Math.max(0, editingProduct.stock + addVal));
    setEditingProduct(null);
    setStockDelta('10');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddProduct({
      name: newName.trim(),
      sku: newSku.trim() || `KW-${Date.now().toString().slice(-4)}`,
      barcode: `8991002${Math.floor(100000 + Math.random() * 899999)}`,
      category: newCat,
      price: Number(newPrice) || 10000,
      costPrice: Math.round((Number(newPrice) || 10000) * 0.8),
      stock: Number(newStock) || 0,
      minStock: 10,
      unit: newUnit.trim() || 'Pcs',
      soldToday: 0,
      badgeColor: '#dcfce7',
    });
    setShowAddModal(false);
    setNewName('');
    setNewSku('');
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
            Barang Dalam Stok &amp; Inventori
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Kelola persediaan barang sembako &amp; toko retail secara realtime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setFilter('Stok Menipis')}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-white border border-[#cbd5e1] text-[#334155] font-bold text-[13px] sm:text-[14px] hover:bg-slate-50 cursor-pointer"
          >
            📦 Riwayat Masuk
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[13px] sm:text-[14px] cursor-pointer"
          >
            + Tambah Barang
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1 min-w-[280px] h-12 bg-white rounded-xl border border-[#cbd5e1] px-4 flex items-center gap-3 focus-within:border-[#279141]">
          <span className="text-[#64748b]">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama barang (Minyak, Telur, Gas, Gula)..."
            className="flex-1 bg-transparent text-[14px] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-12 px-4 rounded-xl font-bold text-[13px] border transition-colors cursor-pointer ${
                  active
                    ? f === 'Stok Menipis'
                      ? 'bg-[#ea580c] border-[#ea580c] text-white'
                      : 'bg-[#166534] border-[#166534] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#475569] hover:bg-slate-50'
                }`}
              >
                {f === 'Stok Menipis' ? '⚠️ Stok Menipis' : f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Inventory Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(175px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4 sm:gap-5">
        {filtered.map((item) => {
          const isLow = item.stock <= item.minStock;
          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-2xs ${
                isLow ? 'border-[#fdba74]' : 'border-[#e2e8f0]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      isLow
                        ? 'bg-[#ffedd5] text-[#c2410c]'
                        : 'bg-[#f0fdf4] text-[#166534]'
                    }`}
                  >
                    {isLow ? 'STOK MENIPIS' : item.category}
                  </span>
                </div>

                <h3 className="font-bold text-[16px] text-[#0f172a] leading-snug">
                  {item.name}
                </h3>
                <div className="font-mono-num text-[12px] text-[#64748b] mt-1">
                  SKU: {item.sku}
                </div>
                <div className="font-bold text-[20px] text-[#166534] mt-3 font-mono-num">
                  {formatRp(item.price)}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#e2e8f0]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] mb-3">
                  <span className="text-[#64748b] font-medium">Stok Tersedia:</span>
                  <span
                    className={`font-bold ${
                      isLow ? 'text-[#dc2626]' : 'text-[#166534]'
                    }`}
                  >
                    {item.stock} {item.unit} ({isLow ? 'Menipis' : 'Aman'})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(item);
                    setStockDelta('10');
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#f8fafc] hover:bg-[#f0fdf4] border border-[#cbd5e1] hover:border-[#279141] text-[#0f172a] hover:text-[#166534] font-bold text-[13px] transition-colors cursor-pointer"
                >
                  Ubah / Tambah Stok
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Stock Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStock}
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-[#e2e8f0]"
          >
            <h3 className="text-lg font-bold text-[#0f172a]">Tambah / Sesuaikan Stok</h3>
            <p className="text-sm text-[#64748b] mt-1 mb-4">
              {editingProduct.name} (Stok saat ini: {editingProduct.stock} {editingProduct.unit})
            </p>
            <label className="block text-xs font-bold text-[#334155] uppercase mb-2">
              Jumlah Tambahan Stok (gunakan negatif untuk kurangi)
            </label>
            <input
              type="number"
              value={stockDelta}
              onChange={(e) => setStockDelta(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-[#cbd5e1] font-bold text-lg outline-none focus:border-[#166534] mb-5"
            />
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 h-10 rounded-xl border border-[#cbd5e1] font-bold text-sm text-[#475569] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 h-10 rounded-xl bg-[#166534] text-white font-bold text-sm cursor-pointer"
              >
                Simpan Stok
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateProduct}
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-[#e2e8f0] space-y-4"
          >
            <h3 className="text-lg font-bold text-[#0f172a]">Tambah Barang Baru</h3>
            <input
              type="text"
              required
              placeholder="Nama Barang (contoh: Gula Merah 500g)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="SKU (opsional)"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as Product['category'])}
                className="h-11 px-3 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              >
                <option value="Sembako">Sembako</option>
                <option value="Minuman">Minuman</option>
                <option value="Gas & Energi">Gas &amp; Energi</option>
                <option value="Bumbu Dapur">Bumbu Dapur</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                placeholder="Harga"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="h-11 px-3 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
              <input
                type="number"
                placeholder="Stok Awal"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="h-11 px-3 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
              <input
                type="text"
                placeholder="Satuan"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="h-11 px-3 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 h-10 rounded-xl border border-[#cbd5e1] font-bold text-sm text-[#475569] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 h-10 rounded-xl bg-[#166534] text-white font-bold text-sm cursor-pointer"
              >
                Simpan Barang
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
