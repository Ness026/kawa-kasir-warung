import { useState } from 'react';
import { formatRp } from '../data/mockData';
import type { StoreSettings, TransactionRecord } from '../types';

interface CetakStrukScreenProps {
  transaction: TransactionRecord;
  settings: StoreSettings;
  onNewTransaction: () => void;
}

export function CetakStrukScreen({
  transaction,
  settings,
  onNewTransaction,
}: CetakStrukScreenProps) {
  const [printLogo, setPrintLogo] = useState(true);
  const [kickDrawer, setKickDrawer] = useState(true);
  const [printQr, setPrintQr] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
            Cetak Struk Kasir
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#64748b] mt-1">
            Pratinjau fisik kertas cetak dan pengaturan printer kasir thermal.
          </p>
        </div>

        <div className="bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[13px] px-4 py-2.5 rounded-xl">
          Struk Terpilih: {transaction.receiptNo}
        </div>
      </div>

      {toast && (
        <div className="mb-4 bg-[#166534] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm">
          {toast}
        </div>
      )}

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
        {/* Left: Thermal Receipt Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-7">
            {/* Store Header */}
            <div className="text-center mb-4">
              {printLogo && (
                <div className="w-14 h-14 mx-auto mb-2 rounded-xl bg-[#279141] flex items-center justify-center">
                  <img
                    src="/assets/77059569508c1e77.svg"
                    alt="KAWA"
                    className="w-10 h-10 object-contain"
                  />
                </div>
              )}
              <div className="font-bold text-[16px] text-[#0f172a]">KAWA KASIR</div>
              <div className="text-[11px] text-[#64748b] mt-0.5">{settings.address}</div>
              <div className="text-[11px] text-[#64748b]">
                Telp: {settings.phone} • NPWPD: 92.118.231.0
              </div>
            </div>

            <div className="border-t border-dashed border-[#cbd5e1] my-3" />

            {/* Meta */}
            <div className="font-mono-num text-[11px] text-[#475569] space-y-1">
              <div className="font-bold">No. Struk : {transaction.receiptNo}</div>
              <div>Waktu     : {transaction.dateLabel}</div>
              <div>Kasir     : {transaction.cashier}</div>
              <div>Pelanggan : Walk-in Customer</div>
            </div>

            <div className="border-t border-dashed border-[#cbd5e1] my-3" />

            {/* Items */}
            <div className="space-y-2.5">
              {transaction.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start text-[12px]">
                  <div>
                    <div className="font-bold text-[#0f172a]">{item.name}</div>
                    <div className="font-mono-num text-[11px] text-[#64748b]">
                      @ {item.qty} × {item.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-[#0f172a]">
                    {(item.qty * item.price).toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-[#cbd5e1] my-3" />

            {/* Totals */}
            <div className="space-y-1 text-[12px]">
              <div className="flex justify-between text-[#475569]">
                <span>
                  Subtotal ({transaction.items.reduce((s, i) => s + i.qty, 0)} Item)
                </span>
                <span className="font-mono-num font-bold text-[#0f172a]">
                  {formatRp(transaction.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Diskon Promosi</span>
                <span className="font-mono-num font-bold text-[#166534]">
                  - {formatRp(transaction.discount)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>PPN Toko (0%)</span>
                <span className="font-mono-num font-bold text-[#0f172a]">
                  {formatRp(transaction.tax)}
                </span>
              </div>
            </div>

            <div className="border-t-2 border-[#0f172a] my-3" />

            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-[14px] text-[#0f172a]">TOTAL PEMBAYARAN</span>
              <span className="font-bold text-[20px] text-[#166534] font-mono-num">
                {formatRp(transaction.total)}
              </span>
            </div>

            <div className="flex justify-between items-center text-[12px] mb-1">
              <span className="font-bold text-[#334155]">
                Metode: {transaction.method === 'QRIS' ? 'QRIS Dinamis' : transaction.method}
              </span>
              <span className="font-bold text-[#2563eb]">{transaction.status} (PAID)</span>
            </div>
            {transaction.refCode && (
              <div className="text-[11px] text-[#64748b] font-mono-num">
                Ref Transaksi: {transaction.refCode}
              </div>
            )}

            <div className="border-t border-dashed border-[#cbd5e1] my-4" />

            {printQr && (
              <div className="flex justify-center mb-3">
                <div className="w-24 h-24 border-2 border-[#0f172a] rounded-lg p-2 grid grid-cols-5 grid-rows-5 gap-1">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div
                      key={i}
                      className={
                        [0, 1, 2, 4, 5, 10, 12, 14, 15, 18, 20, 21, 22, 24].includes(i)
                          ? 'bg-[#0f172a] rounded-[1px]'
                          : 'bg-transparent'
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="text-center text-[11px] text-[#64748b] space-y-0.5">
              <div className="font-bold text-[#0f172a]">Terima Kasih Atas Kunjungan Anda!</div>
              <div>Follow Instagram kami: @kawa.pos</div>
              <div className="font-mono-num text-[10px]">
                WIFI: KAWA_GUEST | Pass: kawacoffee2026
              </div>
            </div>
          </div>
        </div>

        {/* Right: Printer Settings & Actions */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-7">
          <h2 className="text-[20px] font-bold text-[#0f172a]">Pengaturan Printer Kasir</h2>
          <p className="text-[14px] text-[#64748b] mt-1 mb-5">
            Sesuaikan format cetakan fisik thermal sebelum proses cetak.
          </p>

          {/* Printer Status Card */}
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 flex items-center justify-between mb-6">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#dcfce7] flex items-center justify-center text-xl">
                🖨️
              </div>
              <div>
                <div className="font-bold text-[15px] text-[#0f172a]">
                  {settings.printerName}
                </div>
                <div className="text-[12px] text-[#64748b]">Port: USB001 • Ready To Print</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-[#dcfce7] text-[#166534] text-[12px] font-bold px-3.5 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
              ONLINE
            </span>
          </div>

          {/* Paper Size */}
          <div className="mb-6">
            <div className="text-[12px] font-bold text-[#334155] uppercase tracking-wider mb-2">
              UKURAN KERTAS CETAK
            </div>
            <div className="rounded-xl border-2 border-[#279141] bg-[#f0fdf4] py-3 text-center">
              <div className="font-bold text-[14px] text-[#166534]">80 mm (Standar)</div>
              <div className="text-[12px] text-[#15803d]">Kertas Thermal</div>
            </div>
          </div>

          {/* Toggles */}
          <div className="mb-7 space-y-3">
            <div className="text-[12px] font-bold text-[#334155] uppercase tracking-wider">
              OPSI TAMBAHAN CETAK
            </div>

            {[
              {
                label: 'Cetak Logo Header KAWA di Atas Struk',
                value: printLogo,
                onChange: () => setPrintLogo((v) => !v),
              },
              {
                label: 'Buka Laci Kasir (Cash Drawer Kick) Saat Cetak',
                value: kickDrawer,
                onChange: () => setKickDrawer((v) => !v),
              },
              {
                label: 'Cetak QR Code Feedback & Akun Instagram',
                value: printQr,
                onChange: () => setPrintQr((v) => !v),
              },
            ].map((opt) => (
              <div
                key={opt.label}
                className="rounded-xl border border-[#e2e8f0] px-4 py-3.5 flex items-center justify-between"
              >
                <span className="font-semibold text-[14px] text-[#0f172a]">{opt.label}</span>
                <button
                  type="button"
                  onClick={opt.onChange}
                  className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                    opt.value ? 'bg-[#166534]' : 'bg-[#cbd5e1]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      opt.value ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                window.print();
                showToast('Perintah cetak dikirim ke ' + settings.printerName);
              }}
              className="w-full h-13 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[15px] transition-colors cursor-pointer"
            >
              🖨️ Cetak Struk Sekarang (Enter)
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => showToast('Struk siap dikirim ke WhatsApp pelanggan.')}
                className="h-11 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[14px] cursor-pointer"
              >
                💬 Kirim ke WhatsApp
              </button>
              <button
                type="button"
                onClick={() => showToast('PDF Struk ' + transaction.receiptNo + ' diunduh.')}
                className="h-11 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[14px] cursor-pointer"
              >
                📥 Unduh PDF Struk
              </button>
            </div>

            <button
              type="button"
              onClick={onNewTransaction}
              className="w-full h-12 rounded-xl bg-white hover:bg-slate-50 border border-[#cbd5e1] text-[#0f172a] font-bold text-[14px] cursor-pointer"
            >
              + Transaksi Baru (Kasir Siap)
            </button>
          </div>

          <p className="text-[12px] text-[#64748b] mt-5">
            Log cetak struk otomatis tersimpan pada server KAWA POS Cloud (Audit ID: #PRN-8921).
          </p>
        </div>
      </div>
    </div>
  );
}
