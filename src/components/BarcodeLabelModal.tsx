import { useEffect, useMemo, useState } from 'react';
import { Grid, Printer, StickyNote, Tag } from 'lucide-react';
import { BarcodeSvg } from './BarcodeSvg';
import { formatRp } from '../data/mockData';
import type { Product } from '../types';

export type LabelLayoutMode = 'shelf' | 'thermal' | 'a4';

interface BarcodeLabelModalProps {
  isOpen: boolean;
  products: Product[];
  initialProductId?: string | null;
  onClose: () => void;
}

export function BarcodeLabelModal({
  isOpen,
  products,
  initialProductId,
  onClose,
}: BarcodeLabelModalProps) {
  const [layout, setLayout] = useState<LabelLayoutMode>('shelf');
  const [copiesById, setCopiesById] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialProductId) {
      setCopiesById({ [initialProductId]: 1 });
    } else {
      const initial: Record<string, number> = {};
      products.slice(0, 4).forEach((p) => {
        initial[p.id] = 1;
      });
      setCopiesById(initial);
    }
    setSearch('');
  }, [isOpen, initialProductId, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  }, [products, search]);

  const expandedLabels = useMemo(() => {
    const result: { key: string; product: Product }[] = [];
    for (const p of products) {
      const count = copiesById[p.id] || 0;
      for (let i = 0; i < count; i++) {
        result.push({ key: `${p.id}-${i}`, product: p });
      }
    }
    return result;
  }, [products, copiesById]);

  if (!isOpen) return null;

  const setCopyCount = (productId: string, nextCount: number) => {
    const clamped = Math.max(0, Math.min(50, nextCount));
    setCopiesById((prev) => {
      const copy = { ...prev };
      if (clamped === 0) {
        delete copy[productId];
      } else {
        copy[productId] = clamped;
      }
      return copy;
    });
  };

  const handleSelectAllOne = () => {
    const next: Record<string, number> = {};
    filteredProducts.forEach((p) => {
      next[p.id] = 1;
    });
    setCopiesById(next);
  };

  const handlePrintLabels = () => {
    document.body.setAttribute('data-print-mode', 'labels');
    const cleanup = () => {
      document.body.removeAttribute('data-print-mode');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[1120px] max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#166534] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-[18px] sm:text-[22px] font-bold">
              Cetak Stiker Barcode &amp; Label Harga Rak
            </h2>
            <p className="text-[12px] sm:text-[13px] text-[#dcfce7] mt-0.5">
              Pilih barang, atur jumlah salinan, dan pilih layout cetak (Rak Minimarket, Thermal,
              atau Grid A4).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup cetak label"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Product Picker & Quantity */}
          <div className="lg:col-span-5 flex flex-col gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] font-bold text-[#0f172a]">
                Pilih Barang ({expandedLabels.length} Label Siap Cetak)
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllOne}
                  className="min-h-[36px] px-3 rounded-lg bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[12px] cursor-pointer"
                >
                  Pilih Semua (×1)
                </button>
                <button
                  type="button"
                  onClick={() => setCopiesById({})}
                  className="min-h-[36px] px-3 rounded-lg bg-[#f8fafc] border border-[#cbd5e1] text-[#64748b] font-bold text-[12px] cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang, SKU, atau barcode..."
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-sm outline-none focus:border-[#166534] focus:bg-white"
            />

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredProducts.map((p) => {
                const count = copiesById[p.id] || 0;
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-2.5 ${
                      count > 0
                        ? 'bg-[#f0fdf4] border-[#86efac]'
                        : 'bg-white border-[#e2e8f0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[13px] text-[#0f172a] break-words">
                        {p.name}
                      </div>
                      <div className="font-mono-num text-[11px] text-[#64748b] break-all">
                        {p.barcode} • {formatRp(p.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Kurangi label ${p.name}`}
                        onClick={() => setCopyCount(p.id, count - 1)}
                        className="min-w-[38px] min-h-[38px] rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono-num font-bold text-sm">
                        {count}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah label ${p.name}`}
                        onClick={() => setCopyCount(p.id, count + 1)}
                        className="min-w-[38px] min-h-[38px] rounded-lg bg-[#166534] hover:bg-[#15803d] text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Layout Mode + Print Preview */}
          <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  id: 'shelf' as const,
                  title: 'Label Harga Rak',
                  sub: 'Gaya Alfamart / Indomaret',
                  icon: Tag,
                },
                {
                  id: 'thermal' as const,
                  title: 'Stiker Thermal',
                  sub: '40×30mm / 58mm',
                  icon: StickyNote,
                },
                {
                  id: 'a4' as const,
                  title: 'Lembar Grid A4',
                  sub: '3 Kolom Printer Biasa',
                  icon: Grid,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayout(opt.id)}
                    className={`min-h-[56px] rounded-xl border-2 p-2.5 text-left cursor-pointer transition-colors ${
                      layout === opt.id
                        ? 'border-[#166534] bg-[#f0fdf4] text-[#166534]'
                        : 'border-[#e2e8f0] bg-white text-[#334155]'
                    }`}
                  >
                    <div className="font-bold text-[13px] inline-flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.title}</span>
                    </div>
                    <div className="text-[11px] opacity-80">{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            {/* Printable Area */}
            <div className="flex-1 rounded-2xl border border-[#cbd5e1] bg-[#f8fafc] p-4 max-h-[420px] overflow-y-auto">
              {expandedLabels.length === 0 ? (
                <div className="py-16 text-center text-[#64748b] font-semibold text-sm">
                  Tambahkan minimal 1 label barang di sebelah kiri untuk melihat pratinjau cetak.
                </div>
              ) : (
                <div
                  id="kawa-printable-labels"
                  className={
                    layout === 'shelf'
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                      : layout === 'thermal'
                      ? 'flex flex-col items-center gap-3'
                      : 'grid grid-cols-1 sm:grid-cols-3 gap-2.5'
                  }
                >
                  {expandedLabels.map(({ key, product }) => {
                    if (layout === 'shelf') {
                      // Shelf Price Tag (Alfamart / Indomaret Style)
                      return (
                        <div
                          key={key}
                          className="kawa-label-item bg-white border-2 border-[#0f172a] rounded-xl overflow-hidden flex flex-col justify-between"
                        >
                          <div className="bg-[#166534] text-white px-3 py-1.5 flex items-center justify-between gap-2 text-[10px] font-bold">
                            <span>KAWA MART</span>
                            <span className="font-mono-num">{product.sku}</span>
                          </div>
                          <div className="p-3 text-center space-y-1.5">
                            <div className="font-bold text-[13px] text-[#0f172a] leading-snug break-words whitespace-normal">
                              {product.name}
                            </div>
                            <div className="text-[11px] font-semibold text-[#64748b]">
                              Satuan: {product.unit}
                            </div>
                            <div className="bg-[#fef9c3] border border-[#fde047] rounded-lg py-1.5 px-2 font-mono-num font-extrabold text-[22px] text-[#0f172a]">
                              {formatRp(product.price)}
                            </div>
                            <div className="flex justify-center pt-1">
                              <BarcodeSvg
                                value={product.barcode}
                                height={32}
                                width={1.4}
                                fontSize={10}
                                margin={2}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (layout === 'thermal') {
                      // Thermal Sticker 40x30mm / 58mm
                      return (
                        <div
                          key={key}
                          className="kawa-label-item w-[210px] bg-white border border-dashed border-[#64748b] rounded-lg p-2.5 text-center space-y-1"
                        >
                          <div className="font-bold text-[11px] text-[#0f172a] leading-tight break-words whitespace-normal">
                            {product.name}
                          </div>
                          <div className="font-mono-num font-extrabold text-[14px] text-[#166534]">
                            {formatRp(product.price)}
                          </div>
                          <div className="flex justify-center">
                            <BarcodeSvg
                              value={product.barcode}
                              height={28}
                              width={1.25}
                              fontSize={9}
                              margin={2}
                            />
                          </div>
                        </div>
                      );
                    }

                    // Grid A4 Sticker
                    return (
                      <div
                        key={key}
                        className="kawa-label-item bg-white border border-[#94a3b8] rounded-lg p-2.5 text-center flex flex-col justify-between gap-1"
                      >
                        <div className="font-bold text-[11px] text-[#0f172a] leading-tight break-words whitespace-normal">
                          {product.name}
                        </div>
                        <div className="font-mono-num font-bold text-[13px] text-[#166534]">
                          {formatRp(product.price)}
                        </div>
                        <div className="flex justify-center">
                          <BarcodeSvg
                            value={product.barcode}
                            height={26}
                            width={1.15}
                            fontSize={9}
                            margin={1}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={expandedLabels.length === 0}
              onClick={handlePrintLabels}
              className="w-full min-h-[48px] rounded-xl bg-[#279141] hover:bg-[#166534] disabled:bg-[#94a3b8] text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Cetak {expandedLabels.length} Label Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
