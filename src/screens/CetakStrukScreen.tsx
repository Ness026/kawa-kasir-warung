import { useState } from 'react';
import { Copy, MessageCircle, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { KawaLogo } from '../components/KawaLogo';
import { formatRp } from '../data/mockData';
import type { StoreSettings, TransactionRecord } from '../types';

interface CetakStrukScreenProps {
  transaction: TransactionRecord;
  settings: StoreSettings;
  onNewTransaction: () => void;
  newTransactionLabel?: string;
}

export function CetakStrukScreen({
  transaction,
  settings,
  onNewTransaction,
  newTransactionLabel = '+ Transaksi Baru (Kasir Siap)',
}: CetakStrukScreenProps) {
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>(settings.paperSize || '80mm');
  const [printLogo, setPrintLogo] = useState(true);
  const [kickDrawer, setKickDrawer] = useState(true);
  const [printQr, setPrintQr] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const buildReceiptText = () => {
    const lines = [
      `*${settings.storeName}*`,
      settings.address,
      `Telp: ${settings.phone}`,
      '--------------------------------',
      `No. Nota : ${transaction.receiptNo}`,
      `Waktu    : ${transaction.dateLabel}`,
      `Kasir    : ${transaction.cashier}`,
      `Pelanggan: ${transaction.customerName}`,
      '--------------------------------',
      ...transaction.items.map(
        (i) =>
          `${i.name}\n  ${i.qty} x ${formatRp(i.price)} = ${formatRp(i.qty * i.price)}`
      ),
      '--------------------------------',
      `Subtotal : ${formatRp(transaction.subtotal)}`,
      `Diskon   : -${formatRp(transaction.discount)}`,
      `PPN      : ${formatRp(transaction.tax)}`,
      `*TOTAL   : ${formatRp(transaction.total)}*`,
      `Metode   : ${transaction.paymentDetail}`,
      `Dibayar  : ${formatRp(transaction.paidAmount)}`,
      `Kembali  : ${formatRp(transaction.changeAmount)}`,
      '--------------------------------',
      settings.footerText,
    ];
    return lines.join('\n');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildReceiptText());
      showToast(`Ringkasan struk ${transaction.receiptNo} disalin ke clipboard.`);
    } catch {
      showToast('Gagal menyalin otomatis. Gunakan Cetak PDF / Print.');
    }
  };

  const handleWhatsApp = async () => {
    const text = buildReceiptText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard fallback
    }
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('Membuka WhatsApp & menyalin ringkasan struk.');
  };

  const verifyUrl = `${window.location.origin}/?nota=${encodeURIComponent(transaction.receiptNo)}`;

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
            Cetak Struk Kasir
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#64748b] mt-1">
            Pratinjau fisik kertas cetak thermal 58mm / 80mm dan bagikan struk digital.
          </p>
        </div>

        <div className="bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[13px] px-4 py-2.5 rounded-xl font-mono-num">
          Struk Terpilih: {transaction.receiptNo}
        </div>
      </div>

      {toast && (
        <div className="mb-4 bg-[#166534] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm">
          ✓ {toast}
        </div>
      )}

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
        {/* Left: Thermal Receipt Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div
            id="kawa-printable-receipt"
            data-paper={paperSize}
            className={`w-full bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 sm:p-7 transition-all ${
              paperSize === '58mm' ? 'max-w-[320px]' : 'max-w-[420px]'
            }`}
          >
            {/* Store Header */}
            <div className="text-center mb-4">
              {printLogo && (
                <div className="flex justify-center mb-2">
                  <KawaLogo size={52} />
                </div>
              )}
              <div className="font-bold text-[16px] text-[#0f172a] break-words">
                {settings.storeName}
              </div>
              <div className="text-[11px] text-[#64748b] mt-0.5 break-words">
                {settings.address}
              </div>
              <div className="text-[11px] text-[#64748b]">
                Telp: {settings.phone} • Kertas {paperSize}
              </div>
            </div>

            <div className="border-t border-dashed border-[#cbd5e1] my-3" />

            {/* Meta */}
            <div className="font-mono-num text-[11px] text-[#475569] space-y-1">
              <div className="font-bold text-[#0f172a]">No. Nota  : {transaction.receiptNo}</div>
              <div>Waktu     : {transaction.dateLabel}</div>
              <div>Kasir     : {transaction.cashier} ({transaction.shiftLabel})</div>
              <div>Pelanggan : {transaction.customerName}</div>
              {transaction.note && <div>Catatan   : {transaction.note}</div>}
            </div>

            <div className="border-t border-dashed border-[#cbd5e1] my-3" />

            {/* Items */}
            <div className="space-y-2.5">
              {transaction.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start gap-2 text-[12px]">
                  <div className="min-w-0">
                    <div className="font-bold text-[#0f172a] break-words">{item.name}</div>
                    <div className="font-mono-num text-[11px] text-[#64748b]">
                      {item.qty} × {formatRp(item.price)}
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-[#0f172a] shrink-0">
                    {formatRp(item.qty * item.price)}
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
                <span>Diskon</span>
                <span className="font-mono-num font-bold text-[#166534]">
                  - {formatRp(transaction.discount)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>PPN ({settings.taxPercent}%)</span>
                <span className="font-mono-num font-bold text-[#0f172a]">
                  {formatRp(transaction.tax)}
                </span>
              </div>
            </div>

            <div className="border-t-2 border-[#0f172a] my-3" />

            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-[14px] text-[#0f172a]">TOTAL AKHIR</span>
              <span className="font-bold text-[19px] text-[#166534] font-mono-num">
                {formatRp(transaction.total)}
              </span>
            </div>

            <div className="space-y-1 text-[12px] mb-2">
              <div className="flex justify-between items-center gap-2">
                <span className="font-bold text-[#334155] break-words">
                  Metode: {transaction.paymentDetail}
                </span>
                <span className="font-bold text-[#166534] shrink-0">{transaction.status}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Nominal Dibayar</span>
                <span className="font-mono-num font-bold">{formatRp(transaction.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Kembalian</span>
                <span className="font-mono-num font-bold">{formatRp(transaction.changeAmount)}</span>
              </div>
            </div>

            {transaction.refCode && (
              <div className="text-[11px] text-[#64748b] font-mono-num break-all">
                Ref Transaksi: {transaction.refCode}
              </div>
            )}

            <div className="border-t border-dashed border-[#cbd5e1] my-4" />

            {printQr && (
              <div className="flex flex-col items-center mb-3">
                <QRCodeSVG value={verifyUrl} size={96} level="M" />
                <span className="text-[10px] font-mono-num text-[#64748b] mt-1">
                  Verifikasi Struk Digital • {transaction.receiptNo}
                </span>
              </div>
            )}

            <div className="text-center text-[11px] text-[#64748b] space-y-1">
              <div className="font-bold text-[#0f172a] break-words">{settings.footerText}</div>
              <div>Follow Instagram kami: @kawa.pos</div>
            </div>
          </div>
        </div>

        {/* Right: Printer Settings & Actions */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 sm:p-7">
          <h2 className="text-[20px] font-bold text-[#0f172a]">Pengaturan Printer Kasir</h2>
          <p className="text-[14px] text-[#64748b] mt-1 mb-5">
            Sesuaikan format kertas thermal 58mm atau 80mm sebelum mencetak.
          </p>

          {/* Printer Status Card */}
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#dcfce7] text-[#166534] flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-[#0f172a] break-words">
                  {settings.printerName}
                </div>
                <div className="text-[12px] text-[#64748b]">Port: USB001 • Siap Cetak</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-[#dcfce7] text-[#166534] text-[12px] font-bold px-3.5 py-1.5 rounded-full shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
              ONLINE
            </span>
          </div>

          {/* Paper Size Toggle: 58mm vs 80mm */}
          <div className="mb-6">
            <div className="text-[12px] font-bold text-[#334155] uppercase tracking-wider mb-2">
              UKURAN KERTAS CETAK THERMAL
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['58mm', '80mm'] as const).map((sz) => {
                const active = paperSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPaperSize(sz)}
                    className={`min-h-[56px] rounded-xl border-2 px-4 py-2 text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-[#279141] bg-[#f0fdf4] text-[#166534]'
                        : 'border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-[14px]">
                      {sz} {sz === '80mm' ? '(Standar)' : '(Mini)'}
                    </div>
                    <div className="text-[11px]">Kertas Thermal</div>
                  </button>
                );
              })}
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
                label: 'Cetak QR Code Verifikasi Struk Digital',
                value: printQr,
                onChange: () => setPrintQr((v) => !v),
              },
            ].map((opt) => (
              <div
                key={opt.label}
                className="rounded-xl border border-[#e2e8f0] px-4 py-3 flex items-center justify-between gap-3"
              >
                <span className="font-semibold text-[14px] text-[#0f172a]">{opt.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={opt.value}
                  onClick={opt.onChange}
                  className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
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
                document.body.setAttribute('data-print-mode', 'receipt');
                const cleanup = () => {
                  document.body.removeAttribute('data-print-mode');
                  window.removeEventListener('afterprint', cleanup);
                };
                window.addEventListener('afterprint', cleanup);
                window.print();
                window.setTimeout(cleanup, 1500);
                showToast(`Perintah cetak (${paperSize}) dikirim ke ${settings.printerName}`);
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Cetak Struk Sekarang ({paperSize})</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="min-h-[44px] rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Kirim ke WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleCopyText}
                className="min-h-[44px] rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4 shrink-0" />
                <span>Salin Teks / Simpan Nota</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onNewTransaction}
              className="w-full min-h-[46px] rounded-xl bg-white hover:bg-slate-50 border border-[#cbd5e1] text-[#0f172a] font-bold text-[14px] cursor-pointer"
            >
              {newTransactionLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
