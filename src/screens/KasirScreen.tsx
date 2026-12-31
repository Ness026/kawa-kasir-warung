import { useEffect, useMemo, useRef, useState } from 'react';
import { CreditCard, Pause, ScanBarcode, Search, ShoppingCart } from 'lucide-react';
import { formatRp } from '../data/mockData';
import type { CartItem, Product } from '../types';

interface KasirScreenProps {
  products: Product[];
  cart: CartItem[];
  taxPercent: number;
  highlightedProductId: string | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onAddToCart: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onOpenScanner: () => void;
  onOpenPayment: (meta: {
    discount: number;
    tax: number;
    total: number;
    customerName: string;
    note: string;
  }) => void;
  onHoldOrder: (meta: {
    discount: number;
    tax: number;
    total: number;
    customerName: string;
    note: string;
  }) => void;
  onBarcodeScan: (code: string) => void;
}

const CATEGORIES = ['Semua', 'Sembako', 'Minuman', 'Gas & Energi', 'Bumbu Dapur'] as const;

export function KasirScreen({
  products,
  cart,
  taxPercent,
  highlightedProductId,
  searchInputRef,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  onOpenScanner,
  onOpenPayment,
  onHoldOrder,
  onBarcodeScan,
}: KasirScreenProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [discountInput, setDiscountInput] = useState('0');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [note, setNote] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Global USB / Bluetooth barcode scanner keyboard-wedge listener
  const bufferRef = useRef('');
  const lastKeyTimeRef = useRef(0);

  useEffect(() => {
    const isEditableElement = (el: EventTarget | null): boolean => {
      const node = el as HTMLElement | null;
      if (!node) return false;
      const tag = node.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || node.isContentEditable) {
        return true;
      }
      return Boolean(node.closest?.('input, textarea, select, [contenteditable="true"]'));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || isEditableElement(e.target) || isEditableElement(document.activeElement)) {
        bufferRef.current = '';
        return;
      }

      const now = Date.now();
      if (now - lastKeyTimeRef.current > 120) {
        bufferRef.current = '';
      }
      lastKeyTimeRef.current = now;

      if (e.key === 'Enter' && bufferRef.current.length >= 6) {
        const scanned = bufferRef.current;
        bufferRef.current = '';
        onBarcodeScan(scanned);
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBarcodeScan]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, search]);

  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((c) => {
      map[c.product.id] = c.qty;
    });
    return map;
  }, [cart]);

  const totalItems = cart.reduce((acc, c) => acc + c.qty, 0);
  const subtotal = cart.reduce((acc, c) => acc + c.product.price * c.qty, 0);
  const discount = Math.min(subtotal, Number(discountInput.replace(/\D/g, '')) || 0);
  const afterDiscount = Math.max(0, subtotal - discount);
  const tax = Math.round((afterDiscount * taxPercent) / 100);
  const total = afterDiscount + tax;

  const checkoutMeta = {
    discount,
    tax,
    total,
    customerName: customerName.trim() || 'Walk-in Customer',
    note: note.trim(),
  };

  const cartPanelContent = (
    <>
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-[#0f172a]">Keranjang</h2>
            <span className="inline-flex items-center gap-1.5 bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-[11px] font-bold px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
              {totalItems} Item
            </span>
          </div>
          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[36px] px-2.5 rounded-lg text-[12px] font-bold text-[#b91c1c] hover:bg-[#fef2f2] cursor-pointer"
              >
                Kosongkan
              </button>
            )}
            {mobileCartOpen && (
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                className="lg:hidden min-h-[44px] px-3.5 rounded-xl bg-[#f1f5f9] text-[#334155] font-bold text-sm cursor-pointer"
              >
                Tutup ✕
              </button>
            )}
          </div>
        </div>

        {/* Pelanggan & Catatan */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama pelanggan"
            aria-label="Nama pelanggan"
            className="min-h-[40px] px-3 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[12px] font-semibold outline-none focus:border-[#166534]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan pesanan..."
            aria-label="Catatan pesanan"
            className="min-h-[40px] px-3 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[12px] outline-none focus:border-[#166534]"
          />
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {cart.length === 0 ? (
            <div className="h-40 rounded-2xl border border-dashed border-[#cbd5e1] flex flex-col items-center justify-center text-center p-5 text-[#64748b]">
              <span className="text-3xl mb-2">🛒</span>
              <p className="font-bold text-sm">Keranjang masih kosong</p>
              <p className="text-xs mt-1">
                Scan barcode (F2) atau klik &quot;+ Tambahkan&quot; pada produk.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="rounded-xl border border-[#e2e8f0] p-3 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[14px] text-[#0f172a] break-words">
                    {item.product.name}
                  </div>
                  <div className="text-[12px] text-[#64748b] mt-0.5 font-mono-num">
                    {formatRp(item.product.price)} × {item.qty}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Kurangi ${item.product.name}`}
                    onClick={() => onUpdateQty(item.product.id, -1)}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] font-bold text-[#334155] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold text-[14px] font-mono-num">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tambah ${item.product.name}`}
                    onClick={() => onUpdateQty(item.product.id, 1)}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-[#166534] hover:bg-[#15803d] font-bold text-white cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Summary & Checkout */}
      <div className="pt-3 border-t border-[#e2e8f0] mt-3 shrink-0">
        <div className="bg-[#f8fafc] rounded-2xl border border-[#e2e8f0] p-3.5 space-y-2 mb-3">
          <div className="flex justify-between text-[12px] text-[#64748b]">
            <span>Subtotal ({totalItems} Item):</span>
            <span className="font-bold text-[#0f172a] font-mono-num">{formatRp(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center gap-2 text-[12px] text-[#64748b]">
            <span>Diskon (Rp):</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Diskon Rupiah"
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value.replace(/\D/g, ''))}
              className="w-28 h-8 px-2.5 rounded-lg border border-[#cbd5e1] bg-white text-right font-mono-num font-bold text-[#166534] outline-none focus:border-[#166534]"
            />
          </div>
          <div className="flex justify-between text-[12px] text-[#64748b]">
            <span>PPN Toko ({taxPercent}%):</span>
            <span className="font-bold text-[#0f172a] font-mono-num">{formatRp(tax)}</span>
          </div>
          <div className="h-px bg-[#e2e8f0]" />
          <div className="flex justify-between items-center">
            <span className="font-bold text-[13px] text-[#0f172a]">TOTAL TAGIHAN:</span>
            <span className="font-bold text-[20px] text-[#166534] font-mono-num">
              {formatRp(total)}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setMobileCartOpen(false);
              onOpenPayment(checkoutMeta);
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40"
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>Bayar &amp; Cetak Struk (F4) →</span>
          </button>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setMobileCartOpen(false);
              onHoldOrder(checkoutMeta);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[13px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Pause className="w-4 h-4 shrink-0" />
            <span>Tahan Pesanan (Hold Order)</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-[#eeeeee]">
      {/* Product Catalog Area */}
      <div className="flex-1 p-4 sm:p-7 flex flex-col min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <h1 className="text-[22px] sm:text-[28px] font-bold text-[#0f172a] leading-tight">
              Tambahkan Pesanan (Kasir)
            </h1>
            <p className="text-[13px] sm:text-[14px] text-[#64748b] mt-1">
              Scan barcode kamera/USB atau pilih produk ke keranjang aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[46px] px-4 sm:px-5 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[13px] sm:text-[14px] inline-flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <ScanBarcode className="w-4 h-4 shrink-0" />
            <span>Scan Barcode (F2)</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="min-h-[48px] bg-white rounded-xl border border-[#cbd5e1] px-4 flex items-center gap-3 mb-4 shadow-2xs focus-within:border-[#279141] focus-within:ring-2 focus-within:ring-[#279141]/20">
          <Search className="w-4 h-4 text-[#64748b] shrink-0 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama barang, SKU, atau barcode EAN-13 (F1)..."
            className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-[15px] text-[#0f172a] placeholder-[#94a3b8] outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-xs font-bold text-[#64748b] hover:text-[#0f172a] px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] px-4 sm:px-5 rounded-xl text-[13px] sm:text-[14px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#166534] text-white shadow-sm'
                    : 'bg-white text-[#475569] border border-[#e2e8f0] hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Anti-Truncation Responsive Product Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5 sm:gap-4 pb-24 lg:pb-4">
          {filteredProducts.map((product) => {
            const inCart = cartQtyMap[product.id] || 0;
            const isLow = product.stock <= product.minStock;
            const isHighlighted = highlightedProductId === product.id;

            return (
              <div
                key={product.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between h-auto min-h-full shadow-2xs transition-all ${
                  isHighlighted
                    ? 'border-2 border-[#166534] ring-4 ring-[#86efac]/50'
                    : 'border-[#e2e8f0] hover:border-[#279141]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-start gap-2.5 mb-2.5">
                    <div
                      className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-[#166534] text-xs"
                      style={{ backgroundColor: product.badgeColor || '#dcfce7' }}
                    >
                      {product.category.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold text-[#166534] whitespace-normal">
                        {product.category}
                      </div>
                      <div
                        className={`text-[12px] font-bold mt-0.5 whitespace-normal ${
                          product.stock <= 0
                            ? 'text-[#b91c1c]'
                            : isLow
                            ? 'text-[#dc2626]'
                            : 'text-[#64748b]'
                        }`}
                      >
                        {product.stock <= 0
                          ? 'Habis'
                          : isLow
                          ? `Sisa: ${product.stock} ⚠️`
                          : `Stok: ${product.stock}`}
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-[15px] text-[#0f172a] leading-snug break-words whitespace-normal">
                    {product.name}
                  </h3>
                  <div className="font-mono-num text-[11px] text-[#64748b] mt-1 break-all">
                    {product.barcode}
                  </div>
                </div>

                <div className="mt-auto pt-3 space-y-2.5">
                  <div className="font-bold text-[16px] text-[#166534] font-mono-num">
                    {formatRp(product.price)}
                  </div>
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => onAddToCart(product)}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl font-bold text-[13px] whitespace-normal transition-colors cursor-pointer ${
                      inCart > 0
                        ? 'bg-[#dcfce7] text-[#166534] border border-[#86efac] hover:bg-[#bbf7d0]'
                        : 'bg-[#f8fafc] text-[#334155] border border-[#cbd5e1] hover:bg-[#f1f5f9]'
                    } disabled:opacity-40`}
                  >
                    {product.stock <= 0
                      ? 'Stok Habis'
                      : inCart > 0
                      ? `+ Tambah (${inCart} di Cart)`
                      : '+ Tambahkan'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Floating Cart Bar (< lg) */}
      <div className="lg:hidden fixed bottom-[64px] inset-x-0 z-20 px-4 pb-2 pointer-events-none">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="pointer-events-auto w-full min-h-[50px] rounded-2xl bg-[#166534] text-white px-4 py-3 shadow-lg flex items-center justify-between font-bold text-[14px] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            <span>Keranjang ({totalItems} Item)</span>
          </span>
          <span className="font-mono-num">{formatRp(total)} ▸</span>
        </button>
      </div>

      {/* Mobile Cart Drawer (< lg) */}
      {mobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileCartOpen(false)}
          />
          <div className="relative z-10 bg-white rounded-t-3xl p-5 max-h-[88vh] flex flex-col shadow-2xl">
            {cartPanelContent}
          </div>
        </div>
      )}

      {/* Desktop Right Cart Panel (lg+) */}
      <aside className="hidden lg:flex w-[380px] xl:w-[410px] shrink-0 bg-white border-l border-[#e2e8f0] p-5 flex-col justify-between sticky top-0 h-screen">
        {cartPanelContent}
      </aside>
    </div>
  );
}
