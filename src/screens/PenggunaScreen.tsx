import { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { formatRp } from '../data/mockData';
import type {
  CartItem,
  PaymentCategory,
  Product,
  StoreSettings,
  TransactionRecord,
} from '../types';

interface PenggunaScreenProps {
  products: Product[];
  transactions: TransactionRecord[];
  settings: StoreSettings;
  onSelfOrderCheckout: (
    items: CartItem[],
    customerName: string,
    onOpenPayment: () => void
  ) => void;
  onViewReceipt: (tx: TransactionRecord) => void;
  onOpenPwaInstall: () => void;
}

const CATEGORIES = ['Semua', 'Sembako', 'Minuman', 'Gas & Energi', 'Bumbu Dapur'] as const;

export function PenggunaScreen({
  products,
  transactions,
  settings,
  onSelfOrderCheckout,
  onViewReceipt,
  onOpenPwaInstall,
}: PenggunaScreenProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('Pelanggan Mandiri');
  const [receiptQuery, setReceiptQuery] = useState('');
  const [foundTx, setFoundTx] = useState<TransactionRecord | null | 'NOT_FOUND'>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Semua' || p.category === category;
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, category, search]);

  const addItem = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== id) return c;
          const next = c.qty + delta;
          if (next <= 0) return null;
          if (next > c.product.stock) return c;
          return { ...c, qty: next };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0);

  const handleSearchReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const q = receiptQuery.trim().toLowerCase();
    if (!q) return;
    const match = transactions.find((t) => t.receiptNo.toLowerCase() === q || t.receiptNo.toLowerCase().includes(q));
    setFoundTx(match || 'NOT_FOUND');
  };

  const _unusedPaymentTypeCheck: PaymentCategory = 'QRIS';
  void _unusedPaymentTypeCheck;

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 space-y-6">
      {/* PWA Install Banner — Solid KAWA #166534 matching Figma */}
      <div className="rounded-2xl bg-[#166534] text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[26px] font-bold leading-snug break-words">
            Portal Pelanggan — {settings.storeName}
          </h1>
          <p className="text-[13px] text-[#dcfce7] mt-1 break-words">
            Pesan mandiri langsung dari HP/desktop atau cek &amp; unduh struk digital Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPwaInstall}
          className="min-h-[44px] px-4 rounded-xl bg-white text-[#166534] hover:bg-[#f0fdf4] font-bold text-[13px] inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Pasang Shortcut KAWA</span>
        </button>
      </div>

      {/* Cek & Unduh Struk Digital */}
      <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs space-y-4">
        <div>
          <h2 className="text-[18px] font-bold text-[#0f172a]">
            Cek &amp; Unduh Struk Digital
          </h2>
          <p className="text-[13px] text-[#64748b] mt-0.5">
            Masukkan nomor nota Anda (contoh: <span className="font-mono-num font-bold">KW-20261231-0041</span>) untuk melihat ulang atau menyimpan struk.
          </p>
        </div>

        <form onSubmit={handleSearchReceipt} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={receiptQuery}
            onChange={(e) => setReceiptQuery(e.target.value)}
            placeholder="Cari nomor nota (mis. KW-20261231-0041)..."
            className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] font-mono-num text-[14px] outline-none focus:border-[#166534] focus:bg-white"
          />
          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Cek Struk</span>
          </button>
        </form>

        {foundTx === 'NOT_FOUND' && (
          <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] p-3.5 text-[13px] font-bold text-[#b91c1c]">
            Nomor nota tidak ditemukan. Periksa kembali nomor nota pada struk Anda.
          </div>
        )}

        {foundTx && foundTx !== 'NOT_FOUND' && (
          <div className="rounded-xl bg-[#f0fdf4] border border-[#86efac] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono-num font-bold text-[15px] text-[#166534]">
                {foundTx.receiptNo} • {foundTx.status}
              </div>
              <div className="text-[13px] text-[#334155] mt-0.5 break-words">
                {foundTx.dateLabel} • Total{' '}
                <span className="font-mono-num font-bold">{formatRp(foundTx.total)}</span> ({foundTx.paymentDetail})
              </div>
            </div>
            <button
              type="button"
              onClick={() => onViewReceipt(foundTx)}
              className="min-h-[44px] px-4 rounded-xl bg-[#279141] text-white font-bold text-[13px] inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Lihat &amp; Unduh Struk</span>
            </button>
          </div>
        )}
      </div>

      {/* Katalog Produk + Keranjang Self-Order */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk di katalog KAWA..."
              className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#cbd5e1] bg-white text-[14px] outline-none focus:border-[#166534]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] px-4 rounded-xl font-bold text-[13px] border cursor-pointer ${
                  category === cat
                    ? 'bg-[#166534] border-[#166534] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#334155]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Anti-Truncation Responsive Grid */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(205px,1fr))] gap-4">
            {filtered.map((p) => {
              const inCart = cart.find((c) => c.product.id === p.id)?.qty || 0;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-col justify-between h-auto min-h-full shadow-2xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#f0fdf4] text-[#166534] font-bold text-[11px] whitespace-normal">
                        {p.category}
                      </span>
                      <span
                        className={`text-[11px] font-bold whitespace-normal ${
                          p.stock <= 0
                            ? 'text-[#b91c1c]'
                            : p.stock <= p.minStock
                            ? 'text-[#c2410c]'
                            : 'text-[#64748b]'
                        }`}
                      >
                        {p.stock <= 0 ? 'Habis' : `Stok: ${p.stock}`}
                      </span>
                    </div>

                    <h3 className="font-bold text-[15px] text-[#0f172a] leading-snug break-words whitespace-normal">
                      {p.name}
                    </h3>
                  </div>

                  <div className="mt-auto pt-3 space-y-2.5">
                    <div className="font-mono-num font-bold text-[16px] text-[#166534]">
                      {formatRp(p.price)}
                    </div>
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => addItem(p)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl font-bold text-[13px] whitespace-normal cursor-pointer transition-colors ${
                        inCart > 0
                          ? 'bg-[#dcfce7] border border-[#86efac] text-[#166534]'
                          : 'bg-[#f8fafc] border border-[#cbd5e1] text-[#334155] hover:bg-slate-100'
                      } disabled:opacity-40`}
                    >
                      {p.stock <= 0
                        ? 'Stok Habis'
                        : inCart > 0
                        ? `+ Tambah (${inCart} di Pesanan)`
                        : '+ Pesan Item'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Self-Order Cart */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-sm space-y-4 lg:sticky lg:top-6">
          <h2 className="text-[18px] font-bold text-[#0f172a]">
            Keranjang Self-Order ({totalItems} Item)
          </h2>

          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">
              Nama Pemesan
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
            />
          </div>

          <div className="space-y-2.5 max-h-[280px] overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-center text-sm text-[#64748b] py-6">
                Pilih produk dari katalog untuk memesan.
              </p>
            ) : (
              cart.map((c) => (
                <div
                  key={c.product.id}
                  className="rounded-xl border border-[#e2e8f0] p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#0f172a] break-words">
                      {c.product.name}
                    </div>
                    <div className="font-mono-num text-[12px] text-[#64748b]">
                      {formatRp(c.product.price)} × {c.qty}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.product.id, -1)}
                      className="min-w-[40px] min-h-[40px] rounded-lg bg-[#f1f5f9] font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-mono-num font-bold text-sm">
                      {c.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.product.id, 1)}
                      className="min-w-[40px] min-h-[40px] rounded-lg bg-[#166534] text-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[#e2e8f0] flex items-center justify-between">
            <span className="font-bold text-[14px]">Total Tagihan</span>
            <span className="font-mono-num font-bold text-[20px] text-[#166534]">
              {formatRp(subtotal)}
            </span>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() =>
              onSelfOrderCheckout(cart, customerName.trim() || 'Pelanggan Mandiri', () => {
                setCart([]);
              })
            }
            className="w-full min-h-[48px] rounded-xl bg-[#166534] hover:bg-[#15803d] disabled:bg-[#94a3b8] text-white font-bold text-[14px] cursor-pointer"
          >
            Bayar Sekarang (QRIS / Bank / E-Wallet) →
          </button>
        </div>
      </div>
    </div>
  );
}
