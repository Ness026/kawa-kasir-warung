import { useCallback, useEffect, useRef, useState } from 'react';
import { BarcodeLabelModal } from './components/BarcodeLabelModal';
import {
  BarcodeScannerModal,
  type ScanFeedbackState,
} from './components/BarcodeScannerModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { LowStockOverlay } from './components/LowStockOverlay';
import { PaymentModal } from './components/PaymentModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_ACCOUNTS,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_MUTATIONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
} from './data/mockData';
import { AdminScreen } from './screens/AdminScreen';
import { CetakStrukScreen } from './screens/CetakStrukScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { GudangScreen } from './screens/GudangScreen';
import { KasirScreen } from './screens/KasirScreen';
import { LaporanKeuanganScreen } from './screens/LaporanKeuanganScreen';
import { LoginStaffScreen } from './screens/LoginStaffScreen';
import { PengaturanScreen } from './screens/PengaturanScreen';
import { PenggunaScreen } from './screens/PenggunaScreen';
import { RiwayatTransaksiScreen } from './screens/RiwayatTransaksiScreen';
import { StokBarangScreen } from './screens/StokBarangScreen';
import { SupervisorScreen } from './screens/SupervisorScreen';
import { playBeep, triggerHaptic } from './services/audioFeedback';
import { DEFAULT_PAYMENT_CHANNELS } from './services/paymentService';
import { ensureProductBarcodes } from './utils/barcodeUtils';
import type {
  ApprovalRequest,
  AuditLogEntry,
  CartItem,
  PaymentCategory,
  PaymentChannelConfig,
  Product,
  ScreenId,
  StaffAccount,
  StaffRole,
  StaffSession,
  StockMutation,
  StoreSettings,
  TransactionRecord,
} from './types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function generateReceiptNo(txCount: number): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const seq = String(42 + txCount).padStart(4, '0');
  return `KW-${y}${m}${d}-${seq}`;
}

function nowWibString(): string {
  const now = new Date();
  return `${now.toTimeString().slice(0, 8)} WIB`;
}

function nowDateLabel(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y} ${now.toTimeString().slice(0, 8)} WIB`;
}

export function App() {
  const [screen, setScreen] = useState<ScreenId>(() =>
    readStorage<ScreenId>('kawa_screen_v2', 'login')
  );
  const [session, setSession] = useState<StaffSession>(() =>
    readStorage<StaffSession>('kawa_session_v2', {
      role: 'Kasir Toko',
      staffId: 'KW-KSR-0891 (Rizky Pratama)',
      staffName: 'Rizky Pratama',
      shift: 'Shift 1 (Pagi - Siang)',
      initialCash: 500000,
      openedAt: '08:00 WIB',
    })
  );

  const [accounts, setAccounts] = useState<StaffAccount[]>(() =>
    readStorage<StaffAccount[]>('kawa_accounts_v2', INITIAL_ACCOUNTS)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    ensureProductBarcodes(readStorage<Product[]>('kawa_products_v2', INITIAL_PRODUCTS))
  );
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() =>
    readStorage<TransactionRecord[]>('kawa_transactions_v2', INITIAL_TRANSACTIONS)
  );
  const [mutations, setMutations] = useState<StockMutation[]>(() =>
    readStorage<StockMutation[]>('kawa_mutations_v2', INITIAL_MUTATIONS)
  );
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(() =>
    readStorage<ApprovalRequest[]>('kawa_approvals_v2', INITIAL_APPROVALS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStorage<AuditLogEntry[]>('kawa_audit_v2', INITIAL_AUDIT_LOGS)
  );
  const [channels, setChannels] = useState<PaymentChannelConfig[]>(() =>
    readStorage<PaymentChannelConfig[]>('kawa_channels_v2', DEFAULT_PAYMENT_CHANNELS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage<StoreSettings>('kawa_settings_v2', INITIAL_SETTINGS)
  );

  const [cart, setCart] = useState<CartItem[]>([
    { product: INITIAL_PRODUCTS[0], qty: 2 },
    { product: INITIAL_PRODUCTS[1], qty: 1 },
    { product: INITIAL_PRODUCTS[2], qty: 1 },
  ]);
  const [selectedReceipt, setSelectedReceipt] = useState<TransactionRecord>(
    () => transactions[0] || INITIAL_TRANSACTIONS[0]
  );

  // Modals & Overlays
  const [lowStockOpen, setLowStockOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerInitialMode, setScannerInitialMode] = useState<'continuous' | 'single'>(
    'continuous'
  );
  const singleScanCallbackRef = useRef<((code: string) => void) | null>(null);
  const [lastScanFeedback, setLastScanFeedback] = useState<ScanFeedbackState>(null);
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [labelInitialProductId, setLabelInitialProductId] = useState<string | null>(null);
  const [prefillBarcode, setPrefillBarcode] = useState<string | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Checkout context (Kasir or Self-Order Pengguna)
  const [pendingCheckout, setPendingCheckout] = useState<{
    items: CartItem[];
    discount: number;
    tax: number;
    total: number;
    customerName: string;
    note: string;
    source: 'kasir' | 'pengguna';
    afterPay?: () => void;
  } | null>(null);

  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; kind: 'ok' | 'warn' | 'err' } | null>(
    null
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const kasirSearchRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((text: string, kind: 'ok' | 'warn' | 'err' = 'ok') => {
    setToastMsg({ text, kind });
  }, []);

  const addAuditLog = useCallback(
    (action: string, detail: string, actor = session.staffName, role: StaffRole = session.role) => {
      const entry: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: nowDateLabel(),
        actor,
        role,
        action,
        detail,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [session.staffName, session.role]
  );

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    try {
      localStorage.setItem('kawa_screen_v2', JSON.stringify(screen));
      localStorage.setItem('kawa_session_v2', JSON.stringify(session));
      localStorage.setItem('kawa_accounts_v2', JSON.stringify(accounts));
      localStorage.setItem('kawa_products_v2', JSON.stringify(products));
      localStorage.setItem('kawa_transactions_v2', JSON.stringify(transactions));
      localStorage.setItem('kawa_mutations_v2', JSON.stringify(mutations));
      localStorage.setItem('kawa_approvals_v2', JSON.stringify(approvals));
      localStorage.setItem('kawa_audit_v2', JSON.stringify(auditLogs));
      localStorage.setItem('kawa_channels_v2', JSON.stringify(channels));
      localStorage.setItem('kawa_settings_v2', JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [
    screen,
    session,
    accounts,
    products,
    transactions,
    mutations,
    approvals,
    auditLogs,
    channels,
    settings,
  ]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // PWA beforeinstallprompt capture
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Global Keyboard Shortcuts (F1, F2, F4, F8, Esc)
  useEffect(() => {
    if (screen === 'login') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setScannerOpen(false);
        setPaymentModalOpen(false);
        setLowStockOpen(false);
        setPwaModalOpen(false);
        setShortcutsOpen(false);
        return;
      }

      if (e.key === 'F1') {
        e.preventDefault();
        if (screen !== 'kasir') setScreen('kasir');
        setTimeout(() => kasirSearchRef.current?.focus(), 50);
      } else if (e.key === 'F2') {
        e.preventDefault();
        setScannerOpen((v) => !v);
      } else if (e.key === 'F4') {
        e.preventDefault();
        if (cart.length > 0) {
          const sub = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
          const tax = Math.round((sub * settings.taxPercent) / 100);
          setPendingCheckout({
            items: cart,
            discount: 0,
            tax,
            total: sub + tax,
            customerName: 'Walk-in Customer',
            note: '',
            source: 'kasir',
          });
          setPaymentModalOpen(true);
        } else {
          showToast('Keranjang masih kosong.', 'warn');
        }
      } else if (e.key === 'F8') {
        e.preventDefault();
        if (transactions[0]) {
          setSelectedReceipt(transactions[0]);
          setScreen('struk');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, cart, settings.taxPercent, transactions, showToast]);

  const handlePromptPwaInstall = async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    const res = await deferredInstallPrompt.userChoice;
    if (res.outcome === 'accepted') {
      showToast('Aplikasi KAWA berhasil dipasang ke perangkat!');
      setPwaModalOpen(false);
    }
    setDeferredInstallPrompt(null);
  };

  const handleLogin = (newSession: StaffSession) => {
    setSession(newSession);
    addAuditLog(
      'LOGIN_SHIFT',
      `Login sebagai ${newSession.role} (${newSession.shift})`,
      newSession.staffName,
      newSession.role
    );
    if (newSession.role === 'Staff Gudang') {
      setScreen('gudang');
    } else if (newSession.role === 'Supervisor') {
      setScreen('supervisor');
    } else if (newSession.role === 'Admin') {
      setScreen('admin');
    } else {
      setScreen('dashboard');
    }
    showToast(`Selamat bertugas, ${newSession.staffName} (${newSession.role})!`);
  };

  const handleEnterCustomerPortal = () => {
    setSession({
      role: 'Pengguna',
      staffId: 'PUBLIC-USER',
      staffName: 'Pelanggan KAWA',
      shift: 'Shift 1 (Pagi - Siang)',
      initialCash: 0,
      openedAt: nowWibString(),
    });
    setScreen('pengguna');
    showToast('Selamat datang di Portal Pelanggan KAWA!');
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      showToast(`Stok ${product.name} sedang habis!`, 'err');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast(`Maksimal stok tersedia (${product.stock} ${product.unit})`, 'warn');
          return prev;
        }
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

  const handleBarcodeDetected = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.replace(/[\s\r\n]+/g, '').trim();
      if (!normalized) return;

      if (singleScanCallbackRef.current) {
        playBeep(1120, 85);
        triggerHaptic(45);
        const cb = singleScanCallbackRef.current;
        singleScanCallbackRef.current = null;
        cb(normalized);
        showToast(`Barcode "${normalized}" berhasil dipindai ke form.`);
        return;
      }

      const code = normalized.toLowerCase();
      // Match exact barcode/SKU or EAN-13 (13 digits starting with 0) <-> UPC-A (12 digits)
      const upcVariants = new Set<string>([code]);
      if (/^0\d{12}$/.test(code)) {
        upcVariants.add(code.slice(1));
      } else if (/^\d{12}$/.test(code)) {
        upcVariants.add(`0${code}`);
      }

      const found = products.find(
        (p) =>
          upcVariants.has(p.barcode.trim().toLowerCase()) ||
          p.sku.trim().toLowerCase() === code
      );
      if (!found) {
        playBeep(360, 140);
        setLastScanFeedback({ status: 'not_found', code: normalized, at: Date.now() });
        showToast(`Barcode "${normalized}" tidak ditemukan di database produk.`, 'err');
        return;
      }

      playBeep(1120, 85);
      triggerHaptic(45);
      setHighlightedProductId(found.id);
      window.setTimeout(() => setHighlightedProductId(null), 1500);

      if (screen === 'gudang') {
        setProducts((prev) =>
          prev.map((p) => (p.id === found.id ? { ...p, stock: p.stock + 1 } : p))
        );
        setMutations((prev) => [
          {
            id: `mut-${Date.now()}`,
            timestamp: nowDateLabel(),
            productId: found.id,
            productName: found.name,
            sku: found.sku,
            type: 'MASUK',
            qtyChange: 1,
            stockAfter: found.stock + 1,
            reason: 'Scan Barcode Cepat Gudang (+1)',
            actor: session.staffName,
          },
          ...prev,
        ]);
        setLastScanFeedback({
          status: 'found',
          product: found,
          qtyInCart: found.stock + 1,
          at: Date.now(),
        });
        showToast(`Scan Gudang: ${found.name} (+1 ${found.unit})`);
      } else {
        const currentQty = cart.find((c) => c.product.id === found.id)?.qty ?? 0;
        const nextQty = found.stock > currentQty ? currentQty + 1 : currentQty;
        handleAddToCart(found);
        setLastScanFeedback({
          status: 'found',
          product: found,
          qtyInCart: nextQty,
          at: Date.now(),
        });
        showToast(`Ditambahkan: ${found.name} (${found.barcode})`);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, cart, screen, session.staffName, showToast]
  );

  const previewReceiptNo = generateReceiptNo(transactions.length - INITIAL_TRANSACTIONS.length);

  const handleConfirmPayment = (info: {
    method: PaymentCategory;
    paymentDetail: string;
    paidAmount: number;
    changeAmount: number;
    refCode?: string;
  }) => {
    if (!pendingCheckout) return;

    const receiptNo = generateReceiptNo(transactions.length - INITIAL_TRANSACTIONS.length);
    const subtotal = pendingCheckout.items.reduce(
      (s, c) => s + c.product.price * c.qty,
      0
    );

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      receiptNo,
      timestamp: nowWibString(),
      dateLabel: nowDateLabel(),
      cashier: session.staffName,
      shiftLabel: session.shift,
      customerName: pendingCheckout.customerName,
      note: pendingCheckout.note || undefined,
      items: pendingCheckout.items.map((c) => ({
        name: c.product.name,
        qty: c.qty,
        price: c.product.price,
      })),
      subtotal,
      discount: pendingCheckout.discount,
      tax: pendingCheckout.tax,
      total: pendingCheckout.total,
      paidAmount: info.paidAmount,
      changeAmount: info.changeAmount,
      method: info.method,
      paymentDetail: info.paymentDetail,
      status: 'LUNAS',
      refCode: info.refCode,
    };

    // Deduct stock & record mutations
    setProducts((prev) =>
      prev.map((p) => {
        const item = pendingCheckout.items.find((c) => c.product.id === p.id);
        if (!item) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - item.qty),
          soldToday: (p.soldToday ?? 0) + item.qty,
        };
      })
    );

    const newMutations: StockMutation[] = pendingCheckout.items.map((c, idx) => ({
      id: `mut-${Date.now()}-${idx}`,
      timestamp: nowDateLabel(),
      productId: c.product.id,
      productName: c.product.name,
      sku: c.product.sku,
      type: 'KELUAR',
      qtyChange: -c.qty,
      stockAfter: Math.max(0, c.product.stock - c.qty),
      reason: `Penjualan ${receiptNo} (${info.paymentDetail})`,
      actor: session.staffName,
    }));
    setMutations((prev) => [...newMutations, ...prev]);

    setTransactions((prev) => [newTx, ...prev]);
    setSelectedReceipt(newTx);
    setPaymentModalOpen(false);
    if (pendingCheckout.source === 'kasir') {
      setCart([]);
    }
    pendingCheckout.afterPay?.();
    setPendingCheckout(null);

    playBeep(1320, 120);
    setScreen('struk');
    showToast(`Transaksi ${receiptNo} LUNAS (${info.paymentDetail})!`);
    addAuditLog('TRANSAKSI_LUNAS', `${receiptNo} • ${info.paymentDetail} • Rp ${newTx.total.toLocaleString('id-ID')}`);
  };

  const handleHoldOrder = (meta: {
    discount: number;
    tax: number;
    total: number;
    customerName: string;
    note: string;
  }) => {
    if (cart.length === 0) return;
    const receiptNo = generateReceiptNo(transactions.length - INITIAL_TRANSACTIONS.length);
    const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0);

    const holdTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      receiptNo,
      timestamp: nowWibString(),
      dateLabel: nowDateLabel(),
      cashier: session.staffName,
      shiftLabel: session.shift,
      customerName: meta.customerName,
      note: meta.note || undefined,
      items: cart.map((c) => ({
        name: c.product.name,
        qty: c.qty,
        price: c.product.price,
      })),
      subtotal,
      discount: meta.discount,
      tax: meta.tax,
      total: meta.total,
      paidAmount: 0,
      changeAmount: 0,
      method: 'Tunai',
      paymentDetail: 'Tunai (Ditahan)',
      status: 'HOLD',
    };

    setTransactions((prev) => [holdTx, ...prev]);
    setCart([]);
    setScreen('riwayat');
    showToast(`Pesanan ${receiptNo} ditahan (Hold).`, 'warn');
  };

  const handleRequestVoid = (tx: TransactionRecord) => {
    const req: ApprovalRequest = {
      id: `apr-${Date.now()}`,
      createdAt: nowDateLabel(),
      type: 'VOID_TRANSAKSI',
      title: `Permintaan Void Nota ${tx.receiptNo}`,
      description: `Permintaan pembatalan transaksi senilai Rp ${tx.total.toLocaleString('id-ID')} (${tx.paymentDetail}).`,
      requestedBy: `${session.staffName} (${session.role})`,
      amountOrQty: `Rp ${tx.total.toLocaleString('id-ID')}`,
      status: 'MENUNGGU',
      payload: { transactionId: tx.id },
    };
    setApprovals((prev) => [req, ...prev]);
    showToast(`Permintaan Void ${tx.receiptNo} dikirim ke Supervisor.`);
  };

  const handleDecideApproval = (
    approvalId: string,
    decision: 'DISETUJUI' | 'DITOLAK',
    reason: string
  ) => {
    const target = approvals.find((a) => a.id === approvalId);
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === approvalId
          ? { ...a, status: decision, decisionReason: reason, decidedBy: session.staffName }
          : a
      )
    );

    if (decision === 'DISETUJUI' && target?.payload) {
      if (target.type === 'VOID_TRANSAKSI' && target.payload.transactionId) {
        setTransactions((prev) =>
          prev.map((t) =>
            t.id === target.payload?.transactionId ? { ...t, status: 'VOID' } : t
          )
        );
      } else if (
        target.type === 'PO_RESTOCK' &&
        target.payload.productId &&
        target.payload.qty
      ) {
        const qty = target.payload.qty;
        const pid = target.payload.productId;
        setProducts((prev) =>
          prev.map((p) => (p.id === pid ? { ...p, stock: p.stock + qty } : p))
        );
      }
    }

    addAuditLog(
      `APPROVAL_${decision}`,
      `${target?.title || approvalId}: ${reason}`
    );
    showToast(`Permintaan ${decision === 'DISETUJUI' ? 'disetujui' : 'ditolak'}.`);
  };

  if (screen === 'login') {
    return (
      <>
        <LoginStaffScreen
          accounts={accounts}
          onLogin={handleLogin}
          onEnterCustomerPortal={handleEnterCustomerPortal}
          onOpenPwaInstall={() => setPwaModalOpen(true)}
        />
        <PwaInstallModal
          isOpen={pwaModalOpen}
          canPromptInstall={!!deferredInstallPrompt}
          onPromptInstall={handlePromptPwaInstall}
          onClose={() => setPwaModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#eeeeee] overflow-x-hidden">
      <Sidebar
        activeScreen={screen}
        role={session.role}
        staffName={session.staffName}
        onNavigate={setScreen}
        onOpenPwaInstall={() => setPwaModalOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onLogout={() => setScreen('login')}
      />

      <main className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {toastMsg && (
          <div
            role="status"
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg font-bold text-sm flex items-center gap-2 border max-w-[90vw] ${
              toastMsg.kind === 'err'
                ? 'bg-[#b91c1c] text-white border-[#fca5a5]'
                : toastMsg.kind === 'warn'
                ? 'bg-[#b45309] text-white border-[#fde68a]'
                : 'bg-[#166534] text-white border-[#86efac]/40'
            }`}
          >
            <span>{toastMsg.kind === 'err' ? '⚠️' : toastMsg.kind === 'warn' ? 'ℹ️' : '✓'}</span>
            <span className="break-words">{toastMsg.text}</span>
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
            taxPercent={settings.taxPercent}
            highlightedProductId={highlightedProductId}
            searchInputRef={kasirSearchRef}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateCartQty}
            onClearCart={() => setCart([])}
            onOpenScanner={() => {
              singleScanCallbackRef.current = null;
              setScannerInitialMode('continuous');
              setLastScanFeedback(null);
              setScannerOpen(true);
            }}
            onOpenPayment={(meta) => {
              setPendingCheckout({
                items: cart,
                ...meta,
                source: 'kasir',
              });
              setPaymentModalOpen(true);
            }}
            onHoldOrder={handleHoldOrder}
            onBarcodeScan={handleBarcodeDetected}
          />
        )}

        {screen === 'struk' && (
          <CetakStrukScreen
            transaction={selectedReceipt}
            settings={settings}
            onNewTransaction={() =>
              setScreen(session.role === 'Pengguna' ? 'pengguna' : 'kasir')
            }
            newTransactionLabel={
              session.role === 'Pengguna'
                ? '← Kembali ke Katalog Pelanggan'
                : '+ Transaksi Baru (Kasir Siap)'
            }
          />
        )}

        {screen === 'stok' && (
          <StokBarangScreen
            products={products}
            prefillBarcode={prefillBarcode}
            onConsumePrefillBarcode={() => setPrefillBarcode(null)}
            onUpdateStock={(id, nextStock) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === id ? { ...p, stock: nextStock } : p))
              );
              showToast('Stok barang diperbarui.');
            }}
            onAddProduct={(prod) => {
              setProducts((prev) => [{ ...prod, id: `p-${Date.now()}` }, ...prev]);
              showToast(`Barang "${prod.name}" ditambahkan.`);
            }}
            onUpdateProduct={(updated) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p))
              );
              showToast(`Produk "${updated.name}" diperbarui.`);
            }}
            onOpenPrintLabels={(productId) => {
              setLabelInitialProductId(productId ?? null);
              setLabelModalOpen(true);
            }}
            onRequestSingleScan={(onScanned) => {
              singleScanCallbackRef.current = onScanned;
              setScannerInitialMode('single');
              setLastScanFeedback(null);
              setScannerOpen(true);
            }}
          />
        )}

        {screen === 'gudang' && (
          <GudangScreen
            session={session}
            products={products}
            mutations={mutations}
            onRestock={({ productId, qty, supplier, costPrice, note }) => {
              const target = products.find((p) => p.id === productId);
              if (!target) return;
              const nextStock = target.stock + qty;
              setProducts((prev) =>
                prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p))
              );
              setMutations((prev) => [
                {
                  id: `mut-${Date.now()}`,
                  timestamp: nowDateLabel(),
                  productId,
                  productName: target.name,
                  sku: target.sku,
                  type: 'MASUK',
                  qtyChange: qty,
                  stockAfter: nextStock,
                  supplier,
                  costPrice,
                  reason: note,
                  actor: session.staffName,
                },
                ...prev,
              ]);
              addAuditLog('BARANG_MASUK', `${target.name} +${qty} ${target.unit} (${supplier})`);
              showToast(`Barang masuk ${target.name} (+${qty}) berhasil dicatat.`);
            }}
            onSubmitPo={(productId, qty, supplier) => {
              const target = products.find((p) => p.id === productId);
              if (!target) return;
              setApprovals((prev) => [
                {
                  id: `apr-${Date.now()}`,
                  createdAt: nowDateLabel(),
                  type: 'PO_RESTOCK',
                  title: `PO Restock ${target.name} (+${qty} ${target.unit})`,
                  description: `Pengajuan pembelian stok dari supplier ${supplier}.`,
                  requestedBy: `${session.staffName} (${session.role})`,
                  amountOrQty: `${qty} ${target.unit}`,
                  status: 'MENUNGGU',
                  payload: { productId, qty },
                },
                ...prev,
              ]);
              showToast(`PO Restock ${target.name} diajukan ke Supervisor.`);
            }}
            onOpname={(productId, actualStock, reason) => {
              const target = products.find((p) => p.id === productId);
              if (!target) return;
              const diff = actualStock - target.stock;
              setProducts((prev) =>
                prev.map((p) => (p.id === productId ? { ...p, stock: actualStock } : p))
              );
              setMutations((prev) => [
                {
                  id: `mut-${Date.now()}`,
                  timestamp: nowDateLabel(),
                  productId,
                  productName: target.name,
                  sku: target.sku,
                  type: 'OPNAME',
                  qtyChange: diff,
                  stockAfter: actualStock,
                  reason,
                  actor: session.staffName,
                },
                ...prev,
              ]);
              addAuditLog('STOK_OPNAME', `${target.name}: selisih ${diff} (${reason})`);
              showToast(`Stok opname ${target.name} berhasil disimpan.`);
            }}
            onOpenScanner={() => {
              singleScanCallbackRef.current = null;
              setScannerInitialMode('continuous');
              setLastScanFeedback(null);
              setScannerOpen(true);
            }}
            onOpenPrintLabels={(productId) => {
              setLabelInitialProductId(productId ?? null);
              setLabelModalOpen(true);
            }}
          />
        )}

        {screen === 'supervisor' && (
          <SupervisorScreen
            session={session}
            transactions={transactions}
            approvals={approvals}
            auditLogs={auditLogs}
            onDecideApproval={handleDecideApproval}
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
            onRequestVoid={handleRequestVoid}
          />
        )}

        {screen === 'admin' && (
          <AdminScreen
            session={session}
            products={products}
            transactions={transactions}
            accounts={accounts}
            channels={channels}
            settings={settings}
            onSaveAccounts={setAccounts}
            onSaveChannels={setChannels}
            onSaveSettings={setSettings}
            onNotify={(m) => showToast(m)}
          />
        )}

        {screen === 'pengaturan' && (
          <PengaturanScreen
            settings={settings}
            onSaveSettings={setSettings}
            onOpenPwaInstall={() => setPwaModalOpen(true)}
            onLogout={() => setScreen('login')}
          />
        )}

        {screen === 'pengguna' && (
          <PenggunaScreen
            products={products}
            transactions={transactions}
            settings={settings}
            onSelfOrderCheckout={(items, customerName, afterPay) => {
              const sub = items.reduce((s, c) => s + c.product.price * c.qty, 0);
              const tax = Math.round((sub * settings.taxPercent) / 100);
              setPendingCheckout({
                items,
                discount: 0,
                tax,
                total: sub + tax,
                customerName,
                note: 'Self-Order Portal Pengguna',
                source: 'pengguna',
                afterPay,
              });
              setPaymentModalOpen(true);
            }}
            onViewReceipt={(tx) => {
              setSelectedReceipt(tx);
              setScreen('struk');
            }}
            onOpenPwaInstall={() => setPwaModalOpen(true)}
          />
        )}
      </main>

      <LowStockOverlay
        isOpen={lowStockOpen}
        products={products}
        onClose={() => setLowStockOpen(false)}
        onQuickRestock={(id, amount) => {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, stock: p.stock + amount } : p))
          );
          showToast(`Purchase Order (+${amount}) berhasil dicatat.`);
        }}
      />

      <BarcodeScannerModal
        isOpen={scannerOpen}
        products={products}
        initialMode={scannerInitialMode}
        role={session.role}
        cartItemCount={cart.reduce((s, c) => s + c.qty, 0)}
        cartTotal={(() => {
          const sub = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
          return sub + Math.round((sub * settings.taxPercent) / 100);
        })()}
        lastScanFeedback={lastScanFeedback}
        onClose={() => {
          singleScanCallbackRef.current = null;
          setScannerOpen(false);
        }}
        onDetected={handleBarcodeDetected}
        onFinishAndPay={() => {
          if (cart.length === 0) return;
          const sub = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
          const tax = Math.round((sub * settings.taxPercent) / 100);
          setPendingCheckout({
            items: cart,
            discount: 0,
            tax,
            total: sub + tax,
            customerName: 'Walk-in Customer',
            note: '',
            source: 'kasir',
          });
          setPaymentModalOpen(true);
        }}
        onRegisterUnknownBarcode={(code) => {
          setScannerOpen(false);
          setPrefillBarcode(code);
          setScreen('stok');
        }}
      />

      <BarcodeLabelModal
        isOpen={labelModalOpen}
        products={products}
        initialProductId={labelInitialProductId}
        onClose={() => setLabelModalOpen(false)}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        totalAmount={pendingCheckout?.total ?? 0}
        receiptPreviewNo={previewReceiptNo}
        channels={channels}
        onClose={() => setPaymentModalOpen(false)}
        onConfirmPaid={handleConfirmPayment}
      />

      <PwaInstallModal
        isOpen={pwaModalOpen}
        canPromptInstall={!!deferredInstallPrompt}
        onPromptInstall={handlePromptPwaInstall}
        onClose={() => setPwaModalOpen(false)}
      />

      <KeyboardShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

export default App;
