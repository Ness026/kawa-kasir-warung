export type ScreenId =
  | 'login'
  | 'dashboard'
  | 'kasir'
  | 'struk'
  | 'stok'
  | 'laporan'
  | 'riwayat'
  | 'pengaturan'
  | 'admin'
  | 'supervisor'
  | 'gudang'
  | 'pengguna';

export type StaffRole =
  | 'Admin'
  | 'Supervisor'
  | 'Staff Gudang'
  | 'Kasir Toko'
  | 'Pengguna';

export interface StaffAccount {
  id: string;
  staffId: string;
  name: string;
  role: StaffRole;
  pin: string;
  active: boolean;
  shift: 'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)';
}

export interface StaffSession {
  role: StaffRole;
  staffId: string;
  staffName: string;
  shift: 'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)';
  initialCash: number;
  openedAt: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: 'Sembako' | 'Minuman' | 'Gas & Energi' | 'Bumbu Dapur';
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  soldToday?: number;
  expiryDate?: string;
  badgeColor?: string;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export type PaymentCategory = 'QRIS' | 'Bank' | 'E-Wallet' | 'Tunai';

export type BankGroup =
  | 'QRIS Universal'
  | 'Bank Himbara & Nasional'
  | 'Bank Digital'
  | 'Bank Swasta & BPD'
  | 'E-Wallet'
  | 'Tunai';

export interface PaymentChannelConfig {
  id: string;
  name: string;
  shortName: string;
  category: PaymentCategory;
  group: BankGroup;
  enabled: boolean;
  accountNumber: string;
  accountHolder: string;
  supportsQr: boolean;
  supportsVa: boolean;
}

export interface TransactionRecord {
  id: string;
  receiptNo: string;
  timestamp: string;
  dateLabel: string;
  cashier: string;
  shiftLabel: string;
  customerName: string;
  note?: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  changeAmount: number;
  method: PaymentCategory;
  paymentDetail: string;
  status: 'LUNAS' | 'HOLD' | 'VOID' | 'REFUND';
  refCode?: string;
}

export interface StockMutation {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'MASUK' | 'KELUAR' | 'OPNAME' | 'RETUR';
  qtyChange: number;
  stockAfter: number;
  supplier?: string;
  costPrice?: number;
  reason: string;
  actor: string;
}

export interface ApprovalRequest {
  id: string;
  createdAt: string;
  type: 'VOID_TRANSAKSI' | 'REFUND' | 'DISKON_BESAR' | 'PO_RESTOCK' | 'OPNAME_SELISIH';
  title: string;
  description: string;
  requestedBy: string;
  amountOrQty: string;
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';
  decisionReason?: string;
  decidedBy?: string;
  payload?: {
    transactionId?: string;
    productId?: string;
    qty?: number;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: StaffRole;
  action: string;
  detail: string;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  address: string;
  footerText: string;
  taxPercent: number;
  paperSize: '58mm' | '80mm';
  printerName: string;
  autoPrint: boolean;
  paymentMethods: {
    tunai: boolean;
    qris: boolean;
    bank: boolean;
    ewallet: boolean;
  };
}
