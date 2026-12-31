import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Pencil,
  Plus,
  ScanBarcode,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  BarcodeSvg,
  downloadSvgElementAsPng,
  downloadSvgElementAsSvg,
} from '../components/BarcodeSvg';
import { formatRp } from '../data/mockData';
import type { Product } from '../types';
import { generateInternalBarcode, isValidBarcode } from '../utils/barcodeUtils';

interface StokBarangScreenProps {
  products: Product[];
  prefillBarcode?: string | null;
  onConsumePrefillBarcode?: () => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct?: (product: Product) => void;
  onOpenPrintLabels: (productId?: string | null) => void;
  onRequestSingleScan: (onScanned: (code: string) => void) => void;
}

const FILTERS = ['Semua', 'Sembako', 'Minuman', 'Gas & Energi', 'Bumbu Dapur', 'Stok Menipis'] as const;

export function StokBarangScreen({
  products,
  prefillBarcode,
  onConsumePrefillBarcode,
  onUpdateStock,
  onAddProduct,
  onUpdateProduct,
  onOpenPrintLabels,
  onRequestSingleScan,
}: StokBarangScreenProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('Semua');
  const [editingStockProduct, setEditingStockProduct] = useState<Product | null>(null);
  const [stockDelta, setStockDelta] = useState('10');

  // Detail Barcode modal
  const [detailBarcodeProduct, setDetailBarcodeProduct] = useState<Product | null>(null);
  const detailContainerRef = useRef<HTMLDivElement | null>(null);

  // Add / Edit Product modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formCat, setFormCat] = useState<Product['category']>('Sembako');
  const [formPrice, setFormPrice] = useState('15000');
  const [formCostPrice, setFormCostPrice] = useState('12000');
  const [formStock, setFormStock] = useState('20');
  const [formUnit, setFormUnit] = useState('Pcs');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (prefillBarcode) {
      setEditingProduct(null);
      setFormName('');
      setFormSku('');
      setFormBarcode(prefillBarcode);
      setFormCat('Sembako');
      setFormPrice('15000');
      setFormCostPrice('12000');
      setFormStock('10');
      setFormUnit('Pcs');
      setFormError(null);
      setFormOpen(true);
      onConsumePrefillBarcode?.();
    }
  }, [prefillBarcode, onConsumePrefillBarcode]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (filter === 'Semua') return true;
      if (filter === 'Stok Menipis') return p.stock <= p.minStock;
      return p.category === filter;
    });
  }, [products, search, filter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku('');
    setFormBarcode(generateInternalBarcode(products.map((p) => p.barcode)));
    setFormCat('Sembako');
    setFormPrice('15000');
    setFormCostPrice('12000');
    setFormStock('20');
    setFormUnit('Pcs');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormBarcode(p.barcode);
    setFormCat(p.category);
    setFormPrice(String(p.price));
    setFormCostPrice(String(p.costPrice));
    setFormStock(String(p.stock));
    setFormUnit(p.unit);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStockProduct) return;
    const addVal = Number(stockDelta) || 0;
    onUpdateStock(editingStockProduct.id, Math.max(0, editingStockProduct.stock + addVal));
    setEditingStockProduct(null);
    setStockDelta('10');
  };

  const handleGenerateBarcode = () => {
    const used = products
      .filter((p) => p.id !== editingProduct?.id)
      .map((p) => p.barcode);
    setFormBarcode(generateInternalBarcode(used));
    setFormError(null);
  };

  const handleScanFactoryBarcode = () => {
    onRequestSingleScan((scannedCode) => {
      setFormBarcode(scannedCode.trim());
      setFormError(null);
    });
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    const cleanBarcode = formBarcode.trim();

    if (!cleanName) {
      setFormError('Nama barang wajib diisi.');
      return;
    }
    if (!isValidBarcode(cleanBarcode)) {
      setFormError('Format barcode tidak valid. Gunakan 8/13 digit EAN atau minimal 3 karakter alfanumerik.');
      return;
    }

    const duplicate = products.find(
      (p) =>
        p.id !== editingProduct?.id &&
        p.barcode.trim().toLowerCase() === cleanBarcode.toLowerCase()
    );
    if (duplicate) {
      setFormError(
        `Kode barcode "${cleanBarcode}" sudah digunakan oleh produk "${duplicate.name}" (${duplicate.sku}).`
      );
      return;
    }

    const priceNum = Math.max(0, Number(formPrice) || 0);
    const costNum = Math.max(0, Number(formCostPrice) || Math.round(priceNum * 0.8));
    const stockNum = Math.max(0, Number(formStock) || 0);

    if (editingProduct && onUpdateProduct) {
      onUpdateProduct({
        ...editingProduct,
        name: cleanName,
        sku: formSku.trim() || editingProduct.sku,
        barcode: cleanBarcode,
        category: formCat,
        price: priceNum,
        costPrice: costNum,
        stock: stockNum,
        unit: formUnit.trim() || 'Pcs',
      });
    } else {
      onAddProduct({
        name: cleanName,
        sku: formSku.trim() || `KW-${Date.now().toString().slice(-4)}`,
        barcode: cleanBarcode,
        category: formCat,
        price: priceNum,
        costPrice: costNum,
        stock: stockNum,
        minStock: 10,
        unit: formUnit.trim() || 'Pcs',
        soldToday: 0,
        badgeColor: '#dcfce7',
      });
    }

    setFormOpen(false);
    setFormError(null);
  };

  const handleDownloadDetail = (kind: 'svg' | 'png') => {
    if (!detailBarcodeProduct || !detailContainerRef.current) return;
    const svgEl = detailContainerRef.current.querySelector('svg');
    if (!svgEl) return;
    const fileBase = `barcode-${detailBarcodeProduct.sku}-${detailBarcodeProduct.barcode}`;
    if (kind === 'svg') {
      downloadSvgElementAsSvg(svgEl, fileBase);
    } else {
      downloadSvgElementAsPng(svgEl, fileBase);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
            Barang Dalam Stok &amp; Barcode Ritel
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Kelola stok, scan barcode kemasan pabrik, generate barcode internal, dan cetak label rak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onOpenPrintLabels(null)}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#166534] text-[#166534] font-bold text-[13px] sm:text-[14px] hover:bg-[#f0fdf4] inline-flex items-center gap-2 cursor-pointer"
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Cetak Label Massal</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[13px] sm:text-[14px] inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Barang</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1 min-w-[260px] min-h-[48px] bg-white rounded-xl border border-[#cbd5e1] px-4 flex items-center gap-3 focus-within:border-[#279141]">
          <Search className="w-4 h-4 text-[#64748b] shrink-0 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama barang, SKU, atau nomor barcode EAN-13..."
            className="flex-1 min-w-0 bg-transparent text-[14px] outline-none"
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
                className={`min-h-[44px] px-4 rounded-xl font-bold text-[13px] border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? f === 'Stok Menipis'
                      ? 'bg-[#ea580c] border-[#ea580c] text-white'
                      : 'bg-[#166534] border-[#166534] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#475569] hover:bg-slate-50'
                }`}
              >
                {f === 'Stok Menipis' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                <span>{f}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Anti-Truncation Product Inventory Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(175px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4 sm:gap-5">
        {filtered.map((item) => {
          const isLow = item.stock <= item.minStock;
          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col justify-between h-auto min-h-full shadow-2xs ${
                isLow ? 'border-[#fdba74]' : 'border-[#e2e8f0]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-normal ${
                      isLow
                        ? 'bg-[#ffedd5] text-[#c2410c]'
                        : 'bg-[#f0fdf4] text-[#166534]'
                    }`}
                  >
                    {isLow ? 'STOK MENIPIS' : item.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="text-[12px] font-bold text-[#166534] hover:underline px-2 py-1 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>

                <h3 className="font-bold text-[16px] text-[#0f172a] leading-snug break-words whitespace-normal">
                  {item.name}
                </h3>
                <div className="font-mono-num text-[12px] text-[#64748b] mt-1 break-all">
                  SKU: {item.sku}
                </div>
                <div className="font-bold text-[20px] text-[#166534] mt-2 font-mono-num">
                  {formatRp(item.price)}
                </div>

                {/* Live Visual Barcode Preview */}
                <button
                  type="button"
                  onClick={() => setDetailBarcodeProduct(item)}
                  title="Klik untuk perbesar & unduh barcode"
                  className="mt-3 w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] hover:border-[#166534] p-2 flex flex-col items-center cursor-pointer transition-colors"
                >
                  <BarcodeSvg
                    value={item.barcode}
                    height={30}
                    width={1.3}
                    fontSize={10}
                    margin={2}
                  />
                </button>
              </div>

              <div className="mt-auto pt-4 border-t border-[#e2e8f0] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="text-[#64748b] font-medium">Stok Tersedia:</span>
                  <span
                    className={`font-bold ${
                      isLow ? 'text-[#dc2626]' : 'text-[#166534]'
                    }`}
                  >
                    {item.stock} {item.unit} ({isLow ? 'Menipis' : 'Aman'})
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStockProduct(item);
                      setStockDelta('10');
                    }}
                    className="min-h-[42px] px-2.5 rounded-xl bg-[#f8fafc] hover:bg-[#f0fdf4] border border-[#cbd5e1] hover:border-[#279141] text-[#0f172a] hover:text-[#166534] font-bold text-[12px] whitespace-normal transition-colors cursor-pointer"
                  >
                    + / - Stok
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPrintLabels(item.id)}
                    className="min-h-[42px] px-2.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[12px] inline-flex items-center justify-center gap-1.5 whitespace-normal transition-colors cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5 shrink-0" />
                    <span>Label</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Detail & Unduh Barcode */}
      {detailBarcodeProduct && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div
            className="fixed inset-0"
            onClick={() => setDetailBarcodeProduct(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-[#e2e8f0] space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#0f172a] break-words">
                  {detailBarcodeProduct.name}
                </h3>
                <p className="text-xs font-mono-num text-[#64748b]">
                  SKU: {detailBarcodeProduct.sku} • {formatRp(detailBarcodeProduct.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailBarcodeProduct(null)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#f1f5f9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div
              ref={detailContainerRef}
              className="rounded-xl border border-[#e2e8f0] bg-white p-4 flex justify-center"
            >
              <BarcodeSvg
                value={detailBarcodeProduct.barcode}
                height={64}
                width={2}
                fontSize={14}
                margin={8}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadDetail('svg')}
                className="min-h-[44px] rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh SVG</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadDetail('png')}
                className="min-h-[44px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh PNG</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const id = detailBarcodeProduct.id;
                setDetailBarcodeProduct(null);
                onOpenPrintLabels(id);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Tag className="w-4 h-4" />
              <span>Cetak Label Rak / Stiker Produk Ini</span>
            </button>
          </div>
        </div>
      )}

      {/* Edit Stock Modal */}
      {editingStockProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStock}
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-[#e2e8f0]"
          >
            <h3 className="text-lg font-bold text-[#0f172a]">Tambah / Sesuaikan Stok</h3>
            <p className="text-sm text-[#64748b] mt-1 mb-4">
              {editingStockProduct.name} (Stok saat ini: {editingStockProduct.stock}{' '}
              {editingStockProduct.unit})
            </p>
            <label className="block text-xs font-bold text-[#334155] uppercase mb-2">
              Jumlah Tambahan Stok (gunakan negatif untuk kurangi)
            </label>
            <input
              type="number"
              value={stockDelta}
              onChange={(e) => setStockDelta(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#cbd5e1] font-mono-num font-bold text-lg outline-none focus:border-[#166534] mb-5"
            />
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setEditingStockProduct(null)}
                className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] font-bold text-sm text-[#475569] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-[#166534] text-white font-bold text-sm cursor-pointer"
              >
                Simpan Stok
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal with Barcode Scanner + Generator */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-3 sm:p-4">
          <form
            onSubmit={handleSaveProductForm}
            className="bg-white rounded-2xl p-5 sm:p-6 w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl border border-[#e2e8f0] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0f172a]">
                {editingProduct ? 'Edit Barang & Barcode' : 'Tambah Barang Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#f1f5f9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl bg-[#fef2f2] border border-[#fecaca] p-3 text-xs font-bold text-[#b91c1c]"
              >
                ⚠️ {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                Nama Barang
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Indomie Goreng 85g"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
              />
            </div>

            {/* Kode Barcode + 2 Action Buttons */}
            <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5 space-y-2.5">
              <label className="block text-xs font-bold text-[#334155]">
                Kode Barcode (EAN-13 / Pabrik / Internal)
              </label>
              <input
                type="text"
                required
                placeholder="Scan kemasan atau generate otomatis"
                value={formBarcode}
                onChange={(e) => {
                  setFormBarcode(e.target.value);
                  setFormError(null);
                }}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] bg-white font-mono-num font-bold text-sm outline-none focus:border-[#166534]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleScanFactoryBarcode}
                  className="min-h-[42px] px-3 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ScanBarcode className="w-4 h-4 shrink-0" />
                  <span>Scan Barcode Pabrik</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateBarcode}
                  className="min-h-[42px] px-3 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Generate Otomatis (200...)</span>
                </button>
              </div>
              {formBarcode.trim() && (
                <div className="bg-white rounded-lg border border-[#e2e8f0] p-2 flex justify-center">
                  <BarcodeSvg value={formBarcode} height={34} width={1.4} fontSize={10} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">SKU</label>
                <input
                  type="text"
                  placeholder="SKU (opsional)"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-mono-num outline-none focus:border-[#166534]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Kategori</label>
                <select
                  value={formCat}
                  onChange={(e) => setFormCat(e.target.value as Product['category'])}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
                >
                  <option value="Sembako">Sembako</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Gas & Energi">Gas &amp; Energi</option>
                  <option value="Bumbu Dapur">Bumbu Dapur</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Harga Jual</label>
                <input
                  type="number"
                  min={0}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] font-mono-num text-sm outline-none focus:border-[#166534]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Harga Beli</label>
                <input
                  type="number"
                  min={0}
                  value={formCostPrice}
                  onChange={(e) => setFormCostPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] font-mono-num text-sm outline-none focus:border-[#166534]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Stok</label>
                <input
                  type="number"
                  min={0}
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] font-mono-num text-sm outline-none focus:border-[#166534]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Satuan</label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] font-bold text-sm text-[#475569] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-sm cursor-pointer"
              >
                {editingProduct ? 'Simpan Perubahan' : 'Simpan Barang'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
