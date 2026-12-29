import { useState } from 'react';
import { formatRp } from '../data/mockData';

const CASHFLOW_WEEK = [
  { day: 'Sen', income: 250000, expense: 670000 },
  { day: 'Sel', income: 800000, expense: 190000 },
  { day: 'Rab', income: 210000, expense: 450000 },
  { day: 'Kam', income: 640000, expense: 610000 },
  { day: 'Jum (Hari Ini)', income: 750000, expense: 900000, highlight: true },
  { day: 'Sab', income: 500000, expense: 410000 },
  { day: 'Min', income: 160000, expense: 450000 },
];

export function LaporanKeuanganScreen() {
  const [period, setPeriod] = useState('Minggu Ini (Okt)');

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col gap-5 sm:gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a] leading-tight">
            Laporan Keuangan &amp; Arus Kas
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Rekapitulasi pendapatan kotor, keuntungan bersih, dan pengeluaran operasional toko.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() =>
              setPeriod((p) =>
                p === 'Minggu Ini (Okt)' ? 'Bulan Ini (Okt)' : 'Minggu Ini (Okt)'
              )
            }
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#cbd5e1] text-[#334155] font-bold text-[13px] sm:text-[14px] cursor-pointer"
          >
            📅 {period} ▾
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-5 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[13px] sm:text-[14px] cursor-pointer"
          >
            🖨️ Cetak PDF
          </button>
        </div>
      </div>

      {/* Grouped Bar Chart Card */}
      <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4 sm:p-6 shadow-sm overflow-x-auto">
        <div className="min-w-[520px]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-[17px] font-bold text-[#0f172a]">
            Arus Kas Mingguan (Pemasukan vs Pengeluaran)
          </h2>
          <div className="flex items-center gap-5 text-[13px] font-bold">
            <span className="flex items-center gap-2 text-[#166534]">
              <span className="w-3.5 h-3.5 rounded-sm bg-[#16a34a]" />
              Pemasukan (Omset)
            </span>
            <span className="flex items-center gap-2 text-[#475569]">
              <span className="w-3.5 h-3.5 rounded-sm bg-[#64748b]" />
              Pengeluaran
            </span>
          </div>
        </div>

        <div className="relative pl-14 pr-4">
          {/* Y-Axis grid */}
          <div className="h-[260px] flex flex-col justify-between border-b border-[#cbd5e1] relative">
            {['1 Juta', '750k', '500k', '250k', '0'].map((label) => (
              <div key={label} className="relative flex items-center">
                <span className="absolute -left-14 w-12 text-right font-mono-num text-[11px] font-bold text-[#94a3b8]">
                  {label}
                </span>
                <div className="w-full border-t border-dashed border-[#e2e8f0]" />
              </div>
            ))}

            {/* Bars */}
            <div className="absolute inset-0 flex items-end justify-around px-4">
              {CASHFLOW_WEEK.map((d) => {
                const incH = Math.round((d.income / 1000000) * 240);
                const expH = Math.round((d.expense / 1000000) * 240);
                return (
                  <div key={d.day} className="flex items-end gap-2 group relative">
                    <div
                      style={{ height: `${incH}px` }}
                      title={`Pemasukan: ${formatRp(d.income)}`}
                      className="w-7 sm:w-9 rounded-t-lg bg-gradient-to-b from-[#22c55e] to-[#166534] transition-all group-hover:opacity-90"
                    />
                    <div
                      style={{ height: `${expH}px` }}
                      title={`Pengeluaran: ${formatRp(d.expense)}`}
                      className="w-7 sm:w-9 rounded-t-lg bg-gradient-to-b from-[#94a3b8] to-[#64748b] transition-all group-hover:opacity-90"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-Axis labels */}
          <div className="flex justify-around px-4 pt-3">
            {CASHFLOW_WEEK.map((d) => (
              <span
                key={d.day}
                className={`text-[12px] font-bold text-center ${
                  d.highlight ? 'text-[#166534]' : 'text-[#64748b]'
                }`}
              >
                {d.day}
              </span>
            ))}
          </div>
        </div>
        </div>
      </div>

      {/* Bottom 4-Column Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Column 1: Total Uang Masuk & Pengeluaran */}
        <div className="flex flex-col gap-5">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs flex-1">
            <div className="text-[13px] font-bold text-[#475569]">
              Total Uang Masuk (Hari Ini)
            </div>
            <div className="text-[26px] font-bold text-[#0f172a] mt-2">Rp 450.000</div>
            <div className="text-[13px] font-bold text-[#166534] mt-2">
              ↗ 18 Transaksi Kasir
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs flex-1">
            <div className="text-[13px] font-bold text-[#475569]">Pengeluaran</div>
            <div className="text-[26px] font-bold text-[#ef4444] mt-2">Rp 120.000</div>
            <div className="text-[13px] font-medium text-[#dc2626] mt-2">
              Bahan Baku &amp; Operasional
            </div>
          </div>
        </div>

        {/* Column 2: Keuntungan & Saldo Drawer */}
        <div className="flex flex-col gap-5">
          <div className="bg-white rounded-2xl border-2 border-[#86efac] p-5 shadow-2xs flex-1">
            <div className="text-[13px] font-bold text-[#166534]">Keuntungan</div>
            <div className="text-[26px] font-bold text-[#166534] mt-2">Rp 330.000</div>
            <div className="text-[13px] font-bold text-[#15803d] mt-2">
              Margin Keuntungan ~66.6%
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs flex-1">
            <div className="text-[13px] font-bold text-[#475569]">Saldo Drawer (Laci Kasir)</div>
            <div className="text-[26px] font-bold text-[#0f172a] mt-2">Rp 750.000</div>
            <div className="text-[13px] text-[#64748b] mt-2">Termasuk Modal Awal 500rb</div>
          </div>
        </div>

        {/* Column 3: Rincian Pemasukan */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-[16px] font-bold text-[#0f172a]">Rincian Pemasukan</h3>
            <p className="text-[12px] text-[#64748b] mt-0.5 mb-5">
              Berdasarkan kanal pembayaran
            </p>
            <div className="space-y-4 text-[13px]">
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">Tunai (Cash)</span>
                <span className="font-mono-num font-bold text-[#0f172a]">Rp 250.000</span>
              </div>
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">QRIS Dinamis</span>
                <span className="font-mono-num font-bold text-[#166534]">Rp 150.000</span>
              </div>
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">Transfer / E-Wallet</span>
                <span className="font-mono-num font-bold text-[#2563eb]">Rp 50.000</span>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-[#f0fdf4] rounded-xl px-4 py-3 flex justify-between items-center font-bold text-[#166534]">
            <span>Total :</span>
            <span className="font-mono-num">Rp 450.000</span>
          </div>
        </div>

        {/* Column 4: Rincian Pengeluaran */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-[16px] font-bold text-[#0f172a]">Rincian Pengeluaran</h3>
            <p className="text-[12px] text-[#64748b] mt-0.5 mb-5">
              Alokasi beban usaha harian
            </p>
            <div className="space-y-4 text-[13px]">
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">Stok Bahan Baku</span>
                <span className="font-mono-num font-bold text-[#dc2626]">Rp 80.000</span>
              </div>
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">Listrik, Gas &amp; Air</span>
                <span className="font-mono-num font-bold text-[#0f172a]">Rp 25.000</span>
              </div>
              <div className="flex justify-between gap-3 whitespace-nowrap">
                <span className="font-semibold text-[#334155]">Operasional Lain-lain</span>
                <span className="font-mono-num font-bold text-[#475569]">Rp 15.000</span>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-[#fef2f2] rounded-xl px-4 py-3 flex justify-between items-center font-bold text-[#dc2626]">
            <span>Total :</span>
            <span className="font-mono-num">Rp 120.000</span>
          </div>
        </div>
      </div>
    </div>
  );
}
