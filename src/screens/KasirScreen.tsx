import { useMemo, useState } from 'react';
import { formatRp } from '../data/mockData';
import type { CartItem, PaymentMethod, Product } from '../types';

interface KasirScreenProps {
  products: Product[];
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onCheckout: (method: PaymentMethod, hold?: boolean) => void;
}

const CATEGORIES = ['Semua', 'Sembako', 'Minuman', 'Gas & Energi', 'Bumbu Dapur'] as const;
const PAYMENT_METHODS: PaymentMethod[] = ['Tunai', 'QRIS', 'Bank', 'Wallet'];

export function KasirScreen({
  products,
  cart,
  onAddToCart,
  onUpdateQty,
  onCheckout,
}: KasirScreenProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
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
  const discount = 0;
  const tax = 0;
  const total = subtotal - discount + tax;

  const cartPanelContent = (
    <>
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-[#0f172a]">Keranjang</h2>
            <span className="inline-flex items-center gap-1.5 bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-[11px] font-bold px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
              Aktif
            </span>
          </div>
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

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {cart.length === 0 ? (
            <div className="h-44 rounded-2xl border border-dashed border-[#cbd5e1] flex flex-col items-center justify-center text-center p-6 text-[#64748b]">
              <span className="text-3xl mb-2">🛒</span>
              <p className="font-bold text-sm">Keranjang masih kosong</p>
              <p className="text-xs mt-1">Klik &quot;+ Tambahkan&quot; pada produk.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="rounded-xl border border-[#e2e8f0] p-3 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[14px] text-[#0f172a] truncate">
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
        <div className="bg-[#f8fafc] rounded-2xl border border-[#e2e8f0] p-3.5 space-y-1.5 mb-3">
          <div className="flex justify-between text-[12px] text-[#64748b]">
            <span>Subtotal ({totalItems} Item):</span>
            <span className="font-bold text-[#0f172a] font-mono-num">{formatRp(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[12px] text-[#64748b]">
            <span>Diskon Pelanggan:</span>
            <span className="font-bold text-[#166534] font-mono-num">- {formatRp(discount)}</span>
          </div>
          <div className="flex justify-between text-[12px] text-[#64748b]">
            <span>PPN Toko (0%):</span>
            <span className="font-bold text-[#0f172a] font-mono-num">{formatRp(tax)}</span>
          </div>
          <div className="h-px bg-[#e2e8f0] my-1" />
          <div className="flex justify-between items-center pt-0.5">
            <span className="font-bold text-[13px] text-[#0f172a]">TOTAL TAGIHAN:</span>
            <span className="font-bold text-[19px] text-[#166534] font-mono-num">
              {formatRp(total)}
            </span>
          </div>
        </div>

        <div className="mb-3">
          <div className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5">
            METODE PEMBAYARAN
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PAYMENT_METHODS.map((m) => {
              const active = paymentMethod === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`min-h-[42px] rounded-xl text-[12px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                      : 'bg-white border-[#cbd5e1] text-[#475569] hover:bg-slate-50'
                  }`}
                >
                  {m} {active ? '●' : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setMobileCartOpen(false);
              onCheckout(paymentMethod, false);
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[14px] transition-colors cursor-pointer disabled:opacity-40"
          >
            Bayar &amp; Cetak Struk (Enter) →
          </button>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setMobileCartOpen(false);
              onCheckout(paymentMethod, true);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[13px] transition-colors cursor-pointer disabled:opacity-40"
          >
            ⏸ Tahan Pesanan (Hold Order)
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-[#eeeeee]">
      {/* Product Catalog Area */}
      <div className="flex-1 p-4 sm:p-7 flex flex-col min-w-0">
        <div className="mb-4 sm:mb-5">
          <h1 className="text-[22px] sm:text-[28px] font-bold text-[#0f172a] leading-tight">
            Tambahkan Pesanan (Kasir)
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#64748b] mt-1">
            Pilih item produk untuk memasukkannya ke keranjang pelanggan aktif.
          </p>
        </div>

        {/* Search Input */}
        <div className="min-h-[48px] h-12 bg-white rounded-xl border border-[#cbd5e1] px-4 flex items-center gap-3 mb-4 shadow-2xs focus-within:border-[#279141] focus-within:ring-2 focus-within:ring-[#279141]/20">
          <span className="text-[#64748b] text-lg pointer-events-none">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari barang atau scan barcode produk..."
            className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-[15px] text-[#0f172a] placeholder-[#94a3b8] outline-none"
          />
          <span className="text-[#475569] text-xl pointer-events-none" title="Scan Barcode">
            ⊞
          </span>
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

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4 pb-20 lg:pb-4">
          {filteredProducts.map((product) => {
            const inCart = cartQtyMap[product.id] || 0;
            const isLow = product.stock <= product.minStock;
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-col justify-between shadow-2xs hover:border-[#279141]/60 transition-colors"
              >
                <div>
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center font-bold text-[#166534] text-sm"
                      style={{ backgroundColor: product.badgeColor || '#dcfce7' }}
                    >
                      {product.category.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold text-[#166534]">
                        {product.category}
                      </div>
                      <div
                        className={`text-[12px] font-bold mt-0.5 ${
                          isLow ? 'text-[#dc2626]' : 'text-[#64748b]'
                        }`}
                      >
                        {isLow ? `Sisa: ${product.stock} ⚠️` : `Stok: ${product.stock}`}
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-[15px] text-[#0f172a] leading-snug">
                    {product.name}
                  </h3>
                  <div className="font-bold text-[15px] text-[#166534] mt-1 font-mono-num">
                    {formatRp(product.price)}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => onAddToCart(product)}
                  className={`mt-4 w-full min-h-[44px] rounded-xl font-bold text-[13px] transition-colors cursor-pointer ${
                    inCart > 0
                      ? 'bg-[#dcfce7] text-[#166534] border border-[#86efac] hover:bg-[#bbf7d0]'
                      : 'bg-[#f8fafc] text-[#334155] border border-[#cbd5e1] hover:bg-[#f1f5f9]'
                  } disabled:opacity-40`}
                >
                  {inCart > 0 ? `+ Tambah (${inCart} di Cart)` : '+ Tambahkan'}
                </button>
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
          <span>🛒 Keranjang ({totalItems} Item)</span>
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
