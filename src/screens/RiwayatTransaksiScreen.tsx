import { useMemo, useState } from 'react';
import { formatRp } from '../data/mockData';
import type { TransactionRecord } from '../types';

interface RiwayatTransaksiScreenProps {
  transactions: TransactionRecord[];
  onViewReceipt: (tx: TransactionRecord) => void;
  onRequestVoid?: (tx: TransactionRecord) => void;
}

export function RiwayatTransaksiScreen({
  transactions,
  onViewReceipt,
  onRequestVoid,
}: RiwayatTransaksiScreenProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua Status');
  const [methodFilter, setMethodFilter] = useState('Semua Metode');

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.receiptNo.toLowerCase().includes(q) ||
        t.cashier.toLowerCase().includes(q) ||
        t.items.some((i) => i.name.toLowerCase().includes(q));
      const matchStatus =
        statusFilter === 'Semua Status' || t.status === statusFilter;
      const matchMethod =
        methodFilter === 'Semua Metode' || t.method === methodFilter;
      return matchSearch && matchStatus && matchMethod;
    });
  }, [transactions, search, statusFilter, methodFilter]);

  const handleReset = () => {
    setSearch('');
    setStatusFilter('Semua Status');
    setMethodFilter('Semua Metode');
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col gap-5 sm:gap-6">
      {/* Header */}
      <div>
        <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
          Riwayat Transaksi Penjualan
        </h1>
        <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
          Pantau seluruh transaksi kasir, status pembayaran, dan cetak ulang struk pelanggan.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-wrap items-center gap-2.5 sm:gap-3 shadow-2xs">
        <div className="w-full sm:flex-1 sm:min-w-[220px] min-h-[44px] rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 flex items-center gap-2.5 focus-within:border-[#166534]">
          <span className="text-[#64748b] pointer-events-none">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. struk, kasir, atau item..."
            className="flex-1 min-w-0 bg-transparent text-sm outline-none"
          />
        </div>

        <div className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] flex items-center text-sm font-bold text-[#334155]">
          📅 Hari Ini (18 Okt)
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-white text-sm font-bold text-[#334155] outline-none cursor-pointer"
        >
          <option value="Semua Status">Semua Status</option>
          <option value="LUNAS">LUNAS</option>
          <option value="HOLD">HOLD</option>
          <option value="VOID">VOID</option>
          <option value="REFUND">REFUND</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-white text-sm font-bold text-[#334155] outline-none cursor-pointer"
        >
          <option value="Semua Metode">Semua Metode</option>
          <option value="Tunai">Tunai</option>
          <option value="QRIS">QRIS</option>
          <option value="Bank">Bank</option>
          <option value="E-Wallet">E-Wallet</option>
        </select>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-white hover:bg-slate-50 text-sm font-bold text-[#64748b] cursor-pointer"
        >
          Reset
        </button>

        <button
          type="button"
          className="min-h-[44px] px-5 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white text-sm font-bold cursor-pointer"
        >
          Terapkan
        </button>
      </div>

      {/* Mobile Card List (< md) */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-8 text-center text-[#64748b] font-semibold">
            Tidak ada transaksi yang cocok dengan filter.
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className="bg-white rounded-2xl border border-[#e2e8f0] p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono-num font-bold text-[15px] text-[#0f172a]">
                    {tx.receiptNo}
                  </div>
                  <div className="font-mono-num text-[12px] text-[#64748b]">
                    {tx.timestamp} • {tx.cashier.replace(/\s*\([^)]*\)/, '')}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                    tx.status === 'LUNAS'
                      ? 'bg-[#dcfce7] text-[#166534]'
                      : tx.status === 'HOLD'
                      ? 'bg-[#fef3c7] text-[#b45309]'
                      : 'bg-[#fee2e2] text-[#b91c1c]'
                  }`}
                >
                  {tx.status}
                </span>
              </div>

              <div className="text-[13px] text-[#475569]">
                <span className="font-semibold text-[#0f172a]">
                  {tx.items.reduce((s, i) => s + i.qty, 0)} Item
                </span>{' '}
                ({tx.items[0]?.name}
                {tx.items.length > 1 ? `, +${tx.items.length - 1} lainnya` : ''})
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#e2e8f0]">
                <div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#f1f5f9] text-[#334155] font-bold text-[11px] mr-2">
                    {tx.method}
                  </span>
                  <span className="font-mono-num font-bold text-[16px] text-[#0f172a]">
                    {formatRp(tx.total)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onViewReceipt(tx)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[13px] cursor-pointer"
                >
                  Cetak Struk
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden md:block bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[12px] font-bold text-[#64748b] uppercase tracking-wider">
              <th className="py-4 px-5">NO. STRUK</th>
              <th className="py-4 px-4">WAKTU</th>
              <th className="py-4 px-4">KASIR</th>
              <th className="py-4 px-4">ITEM BELANJA</th>
              <th className="py-4 px-4">METODE</th>
              <th className="py-4 px-4">TOTAL (RP)</th>
              <th className="py-4 px-4">STATUS</th>
              <th className="py-4 px-5 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e8f0] text-[14px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#64748b] font-semibold">
                  Tidak ada transaksi yang cocok dengan filter.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-5 font-mono-num font-bold text-[#0f172a] whitespace-nowrap">
                    {tx.receiptNo}
                  </td>
                  <td className="py-4 px-4 font-mono-num text-[#475569] text-[13px] whitespace-nowrap">
                    {tx.timestamp}
                  </td>
                  <td className="py-4 px-4 font-semibold text-[#334155] whitespace-nowrap">
                    {tx.cashier.replace(/\s*\([^)]*\)/, '')}
                  </td>
                  <td className="py-4 px-4 text-[#475569]">
                    <span className="font-semibold text-[#0f172a]">
                      {tx.items.reduce((s, i) => s + i.qty, 0)} Item
                    </span>{' '}
                    ({tx.items[0]?.name}
                    {tx.items.length > 1 ? `, +${tx.items.length - 1} lainnya` : ''})
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className="px-3 py-1 rounded-lg bg-[#f1f5f9] text-[#334155] font-bold text-[12px]">
                      {tx.method}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono-num font-bold text-[#0f172a] whitespace-nowrap">
                    {formatRp(tx.total)}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        tx.status === 'LUNAS'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : tx.status === 'HOLD'
                          ? 'bg-[#fef3c7] text-[#b45309]'
                          : 'bg-[#fee2e2] text-[#b91c1c]'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewReceipt(tx)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] cursor-pointer"
                      >
                        Cetak Struk
                      </button>
                      {onRequestVoid && tx.status !== 'VOID' && (
                        <button
                          type="button"
                          onClick={() => onRequestVoid(tx)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] font-bold text-[12px] cursor-pointer"
                        >
                          Ajukan Void
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
