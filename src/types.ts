export type ScreenId =
  | 'login'
  | 'loading'
  | 'dashboard'
  | 'kasir'
  | 'struk'
  | 'stok'
  | 'laporan'
  | 'riwayat'
  | 'pengaturan';

export type StaffRole = 'Kasir Toko' | 'Staff Gudang' | 'Supervisor';

export interface StaffSession {
  role: StaffRole;
  staffId: string;
  staffName: string;
  shift: 'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)';
  initialCash: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: 'Sembako' | 'Minuman' | 'Gas & Energi' | 'Bumbu Dapur';
  price: number;
  stock: number;
  minStock: number;
  unit: string;
  soldToday?: number;
  badgeColor?: string;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Bank' | 'Wallet';

export interface TransactionRecord {
  id: string;
  receiptNo: string;
  timestamp: string;
  dateLabel: string;
  cashier: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  method: PaymentMethod;
  status: 'LUNAS' | 'HOLD' | 'BATAL';
  refCode?: string;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  address: string;
  printerName: string;
  autoPrint: boolean;
  paymentMethods: {
    tunai: boolean;
    qris: boolean;
    bank: boolean;
    ewallet: boolean;
  };
}
