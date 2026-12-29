import { useEffect, useState } from 'react';
import { LowStockOverlay } from './components/LowStockOverlay';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
} from './data/mockData';
import { CetakStrukScreen } from './screens/CetakStrukScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { KasirScreen } from './screens/KasirScreen';
import { LaporanKeuanganScreen } from './screens/LaporanKeuanganScreen';
import { LoginStaffScreen } from './screens/LoginStaffScreen';
import { PengaturanScreen } from './screens/PengaturanScreen';
import { RiwayatTransaksiScreen } from './screens/RiwayatTransaksiScreen';
import { StokBarangScreen } from './screens/StokBarangScreen';
import type {
  CartItem,
  PaymentMethod,
  Product,
  ScreenId,
  StaffSession,
  StoreSettings,
  TransactionRecord,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [screen, setScreen] = useState<ScreenId>(() =>
    readStorage<ScreenId>('kawa_screen', 'login')
  );
  const [session, setSession] = useState<StaffSession>(() =>
    readStorage<StaffSession>('kawa_session', {
      role: 'Kasir Toko',
      staffId: 'KW-KSR-0891 (Rizky Pratama)',
      staffName: 'Adam Wong',
      shift: 'Shift 1 (Pagi - Siang)',
      initialCash: 500000,
    })
  );

  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>('kawa_products', INITIAL_PRODUCTS)
  );
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() =>
    readStorage<TransactionRecord[]>('kawa_transactions', INITIAL_TRANSACTIONS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage<StoreSettings>('kawa_settings', INITIAL_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>([
    { product: INITIAL_PRODUCTS[0], qty: 2 },
    { product: INITIAL_PRODUCTS[1], qty: 1 },
    { product: INITIAL_PRODUCTS[2], qty: 1 },
  ]);
  const [selectedReceipt, setSelectedReceipt] = useState<TransactionRecord>(
    () => transactions[0] || INITIAL_TRANSACTIONS[0]
  );
  const [lowStockOpen, setLowStockOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    try {
      localStorage.setItem('kawa_screen', JSON.stringify(screen));
      localStorage.setItem('kawa_session', JSON.stringify(session));
      localStorage.setItem('kawa_products', JSON.stringify(products));
      localStorage.setItem('kawa_transactions', JSON.stringify(transactions));
      localStorage.setItem('kawa_settings', JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [screen, session, products, transactions, settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const handleLogin = (newSession: StaffSession) => {
    setSession(newSession);
    setScreen('dashboard');
    showToast(`Shift dibuka! Selamat bertugas, ${newSession.staffName}.`);
  };

  const handleAddToCart = (product: Product) => {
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

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== productId) return c;
          const nextQty = c.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > c.product.stock) return c;
          return { ...c, qty: nextQty };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const handleCheckout = (method: PaymentMethod, hold = false) => {
    if (cart.length === 0) return;
    const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
    const nextNum = 19 + (transactions.length - INITIAL_TRANSACTIONS.length);
    const receiptNo = `#KW-2026-00${nextNum}`;
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 8);

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      receiptNo,
      timestamp: `${timeStr} WIB`,
      dateLabel: `18/10/2026 ${timeStr}`,
      cashier: session.staffName,
      items: cart.map((c) => ({
        name: c.product.name,
        qty: c.qty,
        price: c.product.price,
      })),
      subtotal,
      discount: 0,
      tax: 0,
      total: subtotal,
      method,
      status: hold ? 'HOLD' : 'LUNAS',
      refCode: method === 'QRIS' ? `QR-NMID-${Date.now().toString().slice(-8)}` : undefined,
    };

    if (!hold) {
      setProducts((prev) =>
        prev.map((p) => {
          const item = cart.find((c) => c.product.id === p.id);
          if (!item) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - item.qty),
            soldToday: (p.soldToday ?? 0) + item.qty,
          };
        })
      );
    }

    setTransactions((prev) => [newTx, ...prev]);
    setCart([]);
    setSelectedReceipt(newTx);
    if (!hold) {
      setScreen('struk');
      showToast(`Pembayaran ${receiptNo} berhasil!`);
    } else {
      setScreen('riwayat');
      showToast(`Pesanan ${receiptNo} ditahan (Hold).`);
    }
  };

  const handleUpdateStock = (productId: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
    );
    showToast('Stok barang berhasil diperbarui.');
  };

  const handleQuickRestock = (productId: string, amount: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + amount } : p))
    );
    showToast(`Purchase Order (+${amount}) berhasil dicatat.`);
  };

  const handleAddProduct = (product: Omit<Product, 'id'>) => {
    setProducts((prev) => [{ ...product, id: `p-${Date.now()}` }, ...prev]);
    showToast(`Barang "${product.name}" ditambahkan.`);
  };

  if (screen === 'login') {
    return <LoginStaffScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#eeeeee] overflow-x-hidden">
      <Sidebar activeScreen={screen} onNavigate={setScreen} />

      <main className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {toastMsg && (
          <div className="fixed top-4 right-4 z-50 bg-[#166534] text-white px-4 py-3 rounded-xl shadow-lg font-bold text-sm flex items-center gap-2 border border-[#86efac]/40">
            <span>✓</span>
            <span>{toastMsg}</span>
          </div>
        )}

        {screen === 'dashboard' && (
          <DashboardScreen
            session={session}
            storeName={settings.storeName}
            products={products}
            transactions={transactions}
            onNavigate={setScreen}
            onOpenLowStockOverlay={() => setLowStockOpen(true)}
          />
        )}

        {screen === 'kasir' && (
          <KasirScreen
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateCartQty}
            onCheckout={handleCheckout}
          />
        )}

        {screen === 'struk' && (
          <CetakStrukScreen
            transaction={selectedReceipt}
            settings={settings}
            onNewTransaction={() => setScreen('kasir')}
          />
        )}

        {screen === 'stok' && (
          <StokBarangScreen
            products={products}
            onUpdateStock={handleUpdateStock}
            onAddProduct={handleAddProduct}
          />
        )}

        {screen === 'laporan' && <LaporanKeuanganScreen />}

        {screen === 'riwayat' && (
          <RiwayatTransaksiScreen
            transactions={transactions}
            onViewReceipt={(tx) => {
              setSelectedReceipt(tx);
              setScreen('struk');
            }}
          />
        )}

        {screen === 'pengaturan' && (
          <PengaturanScreen
            settings={settings}
            onSaveSettings={setSettings}
            onLogout={() => setScreen('login')}
          />
        )}
      </main>

      <LowStockOverlay
        isOpen={lowStockOpen}
        products={products}
        onClose={() => setLowStockOpen(false)}
        onQuickRestock={handleQuickRestock}
      />
    </div>
  );
}

export default App;
