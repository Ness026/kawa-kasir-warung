import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { formatRp } from '../data/mockData';
import {
  createDemoPaymentSession,
  verifyDemoPayment,
  type PaymentSession,
} from '../services/paymentService';
import type { PaymentCategory, PaymentChannelConfig } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  totalAmount: number;
  receiptPreviewNo: string;
  channels: PaymentChannelConfig[];
  onClose: () => void;
  onConfirmPaid: (info: {
    method: PaymentCategory;
    paymentDetail: string;
    paidAmount: number;
    changeAmount: number;
    refCode?: string;
  }) => void;
}

const TABS: ('Semua' | PaymentCategory)[] = ['Semua', 'QRIS', 'Bank', 'E-Wallet', 'Tunai'];

export function PaymentModal({
  isOpen,
  totalAmount,
  receiptPreviewNo,
  channels,
  onClose,
  onConfirmPaid,
}: PaymentModalProps) {
  const [activeTab, setActiveTab] = useState<'Semua' | PaymentCategory>('Semua');
  const [search, setSearch] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannelConfig | null>(null);
  const [paymentSession, setPaymentSession] = useState<PaymentSession | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [cashInput, setCashInput] = useState('');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const enabledChannels = useMemo(
    () => channels.filter((c) => c.enabled),
    [channels]
  );

  const filteredChannels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enabledChannels.filter((c) => {
      const matchTab = activeTab === 'Semua' || c.category === activeTab;
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [enabledChannels, activeTab, search]);

  useEffect(() => {
    if (isOpen) {
      const defaultQris =
        enabledChannels.find((c) => c.id === 'qris-dinamis') || enabledChannels[0] || null;
      setSelectedChannel(defaultQris);
      setCashInput(String(totalAmount));
      setSearch('');
      setActiveTab('Semua');
      setIsVerifying(false);
    }
  }, [isOpen, totalAmount, enabledChannels]);

  useEffect(() => {
    if (!isOpen || !selectedChannel || selectedChannel.category === 'Tunai') {
      setPaymentSession(null);
      return;
    }
    const sess = createDemoPaymentSession(selectedChannel, totalAmount, receiptPreviewNo);
    setPaymentSession(sess);
    setSecondsLeft(300);
  }, [isOpen, selectedChannel, totalAmount, receiptPreviewNo]);

  useEffect(() => {
    if (!paymentSession || paymentSession.status === 'LUNAS' || paymentSession.status === 'KEDALUWARSA') {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPaymentSession((s) => (s ? { ...s, status: 'KEDALUWARSA' } : null));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paymentSession]);

  if (!isOpen) return null;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored
    }
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 1800);
  };

  const cashNumeric = Number(cashInput.replace(/\D/g, '')) || 0;
  const cashChange = cashNumeric - totalAmount;
  const isCashEnough = cashNumeric >= totalAmount;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleVerifyNonCash = async () => {
    if (!paymentSession || !selectedChannel) return;
    setIsVerifying(true);
    setPaymentSession({ ...paymentSession, status: 'MEMVERIFIKASI' });
    const verified = await verifyDemoPayment(paymentSession);
    setPaymentSession(verified);
    setIsVerifying(false);

    const detailLabel =
      selectedChannel.category === 'QRIS'
        ? selectedChannel.shortName
        : selectedChannel.category === 'Bank'
        ? `Transfer - ${selectedChannel.shortName}`
        : `E-Wallet - ${selectedChannel.shortName}`;

    onConfirmPaid({
      method: selectedChannel.category,
      paymentDetail: detailLabel,
      paidAmount: totalAmount,
      changeAmount: 0,
      refCode: verified.sessionId,
    });
  };

  const handleConfirmCash = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCashEnough) return;
    onConfirmPaid({
      method: 'Tunai',
      paymentDetail: cashChange === 0 ? 'Tunai (Uang Pas)' : 'Tunai',
      paidAmount: cashNumeric,
      changeAmount: cashChange,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[1040px] max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#166534] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[18px] sm:text-[22px] font-bold">
                Pembayaran Transaksi
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#bbf7d0] text-[11px] font-bold">
                Mode Demo Gateway
              </span>
            </div>
            <p className="text-[13px] text-[#dcfce7] mt-0.5">
              Nota: <span className="font-mono-num font-bold">{receiptPreviewNo}</span> • Total:{' '}
              <span className="font-mono-num font-bold text-white">{formatRp(totalAmount)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Channel Picker */}
          <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
            {/* Search & Tabs */}
            <div className="space-y-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bank atau e-wallet (BRI, BCA, SeaBank, GoPay, QRIS)..."
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] outline-none focus:border-[#166534] focus:bg-white"
              />

              <div className="flex flex-wrap gap-2">
                {TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`min-h-[40px] px-4 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#166534] border-[#166534] text-white'
                          : 'bg-white border-[#cbd5e1] text-[#475569] hover:bg-slate-50'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Channel Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredChannels.map((ch) => {
                const isSelected = selectedChannel?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannel(ch)}
                    className={`min-h-[54px] p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                      isSelected
                        ? 'bg-[#f0fdf4] border-2 border-[#166534] text-[#166534]'
                        : 'bg-white border-[#e2e8f0] hover:border-[#166534]/50 text-[#0f172a]'
                    }`}
                  >
                    <div className="font-bold text-[13px] leading-snug break-words">
                      {ch.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-[#f1f5f9] text-[#475569] font-semibold">
                        {ch.group}
                      </span>
                      {ch.supportsQr && (
                        <span className="px-2 py-0.5 rounded-md bg-[#dcfce7] text-[#166534] font-bold">
                          QR
                        </span>
                      )}
                      {ch.supportsVa && (
                        <span className="px-2 py-0.5 rounded-md bg-[#dbeafe] text-[#1d4ed8] font-bold">
                          VA/Rek
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Payment Detail */}
          <div className="lg:col-span-5 bg-[#f8fafc] rounded-2xl border border-[#e2e8f0] p-4 sm:p-5 flex flex-col justify-between">
            {!selectedChannel ? (
              <div className="py-12 text-center text-[#64748b] font-semibold">
                Pilih metode pembayaran di sebelah kiri.
              </div>
            ) : selectedChannel.category === 'Tunai' ? (
              <form onSubmit={handleConfirmCash} className="space-y-4">
                <div>
                  <h3 className="text-[17px] font-bold text-[#0f172a]">Pembayaran Tunai</h3>
                  <p className="text-[13px] text-[#64748b]">
                    Masukkan uang yang diterima dari pelanggan.
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3.5 flex justify-between items-center">
                  <span className="text-[13px] font-bold text-[#475569]">Total Tagihan</span>
                  <span className="font-mono-num text-[20px] font-bold text-[#166534]">
                    {formatRp(totalAmount)}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="cash-received-input"
                    className="block text-[12px] font-bold text-[#334155] uppercase mb-1.5"
                  >
                    Nominal Uang Diterima (Rp)
                  </label>
                  <input
                    id="cash-received-input"
                    type="text"
                    inputMode="numeric"
                    value={cashNumeric ? cashNumeric.toLocaleString('id-ID') : ''}
                    onChange={(e) => setCashInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-[#cbd5e1] focus:border-[#166534] bg-white font-mono-num font-bold text-[19px] outline-none"
                  />
                </div>

                {/* Quick Cash Buttons */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCashInput(String(totalAmount))}
                    className="min-h-[40px] px-3 rounded-lg bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[12px] cursor-pointer"
                  >
                    Uang Pas
                  </button>
                  {[10000, 20000, 50000, 100000].map((add) => (
                    <button
                      key={add}
                      type="button"
                      onClick={() => setCashInput(String(totalAmount + add))}
                      className="min-h-[40px] px-3 rounded-lg bg-white border border-[#cbd5e1] text-[#334155] font-bold text-[12px] cursor-pointer hover:bg-slate-50"
                    >
                      +{formatRp(add)}
                    </button>
                  ))}
                </div>

                <div
                  className={`rounded-xl border p-3.5 flex justify-between items-center ${
                    isCashEnough
                      ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#166534]'
                      : 'bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]'
                  }`}
                >
                  <span className="text-[13px] font-bold">
                    {isCashEnough ? 'Kembalian' : 'Uang Kurang'}
                  </span>
                  <span className="font-mono-num text-[18px] font-bold">
                    {formatRp(Math.abs(cashChange))}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isCashEnough}
                  className="w-full min-h-[48px] rounded-xl bg-[#166534] hover:bg-[#15803d] disabled:bg-[#94a3b8] disabled:cursor-not-allowed text-white font-bold text-[15px] cursor-pointer"
                >
                  Selesaikan Pembayaran Tunai &amp; Cetak Struk
                </button>
              </form>
            ) : (
              paymentSession && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[16px] font-bold text-[#0f172a] break-words">
                        {selectedChannel.name}
                      </h3>
                      <p className="text-[12px] text-[#64748b] mt-0.5">
                        {selectedChannel.accountHolder}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        paymentSession.status === 'LUNAS'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : paymentSession.status === 'KEDALUWARSA'
                          ? 'bg-[#fee2e2] text-[#b91c1c]'
                          : 'bg-[#fef3c7] text-[#b45309]'
                      }`}
                    >
                      {paymentSession.status === 'MENUNGGU'
                        ? `Menunggu (${formatTimer(secondsLeft)})`
                        : paymentSession.status}
                    </span>
                  </div>

                  {/* QR Code */}
                  {selectedChannel.supportsQr && (
                    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-col items-center">
                      <QRCodeSVG
                        value={paymentSession.qrPayload}
                        size={172}
                        level="M"
                        includeMargin
                      />
                      <p className="text-[11px] text-[#64748b] text-center mt-2">
                        Scan QR melalui aplikasi {selectedChannel.shortName} atau mobile banking
                        pendukung QRIS.
                      </p>
                    </div>
                  )}

                  {/* Nominal + Salin */}
                  <div className="bg-white rounded-xl border border-[#e2e8f0] p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-[#64748b] font-bold">NOMINAL TEPAT</div>
                      <div className="font-mono-num font-bold text-[17px] text-[#166534]">
                        {formatRp(totalAmount)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(String(totalAmount), 'Nominal')}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] cursor-pointer"
                    >
                      {copiedLabel === 'Nominal' ? '✓ Disalin' : 'Salin Nominal'}
                    </button>
                  </div>

                  {/* Virtual Account / Rekening */}
                  {selectedChannel.supportsVa && (
                    <div className="bg-white rounded-xl border border-[#e2e8f0] p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#64748b] font-bold">
                          NO. VA / REKENING
                        </div>
                        <div className="font-mono-num font-bold text-[14px] text-[#0f172a] break-all">
                          {paymentSession.virtualAccount}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(paymentSession.virtualAccount, 'VA')}
                        className="min-h-[40px] px-3.5 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] text-[#334155] font-bold text-[12px] cursor-pointer shrink-0"
                      >
                        {copiedLabel === 'VA' ? '✓ Disalin' : 'Salin VA'}
                      </button>
                    </div>
                  )}

                  {/* Verify Action */}
                  <button
                    type="button"
                    disabled={isVerifying || paymentSession.status === 'KEDALUWARSA'}
                    onClick={handleVerifyNonCash}
                    className="w-full min-h-[48px] rounded-xl bg-[#166534] hover:bg-[#15803d] disabled:bg-[#94a3b8] text-white font-bold text-[14px] cursor-pointer"
                  >
                    {isVerifying
                      ? 'Memverifikasi Pembayaran...'
                      : '✓ Verifikasi / Tandai Lunas (Mode Demo)'}
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
