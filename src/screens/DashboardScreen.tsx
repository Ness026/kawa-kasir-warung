import { useState } from 'react';
import { formatRp, WEEKLY_REVENUE } from '../data/mockData';
import type { Product, ScreenId, StaffSession, TransactionRecord } from '../types';

interface DashboardScreenProps {
  session: StaffSession;
  storeName: string;
  products: Product[];
  transactions: TransactionRecord[];
  onNavigate: (screen: ScreenId) => void;
  onOpenLowStockOverlay: () => void;
}

export function DashboardScreen({
  session,
  storeName,
  products,
  transactions,
  onNavigate,
  onOpenLowStockOverlay,
}: DashboardScreenProps) {
  const [period, setPeriod] = useState<'7 Hari Terakhir' | '30 Hari Terakhir'>('7 Hari Terakhir');

  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const completedTx = transactions.filter((t) => t.status === 'LUNAS');
  const todayRevenue = 450000 + Math.max(0, completedTx.length - 4) * 25000;
  const todayProfit = Math.round(todayRevenue * 0.2667);
  const topProducts = [...products]
    .sort((a, b) => (b.soldToday ?? 0) - (a.soldToday ?? 0))
    .slice(0, 4);

  const rankColors = [
    { bg: 'bg-[#dcfce7]', text: 'text-[#166534]' },
    { bg: 'bg-[#dbeafe]', text: 'text-[#2563eb]' },
    { bg: 'bg-[#f3e8ff]', text: 'text-[#a855f7]' },
    { bg: 'bg-[#f1f5f9]', text: 'text-[#475569]' },
  ];

  // Chart coordinates
  const chartW = 720;
  const chartH = 260;
  const padL = 52;
  const padR = 24;
  const padT = 28;
  const padB = 34;
  const maxVal = 550000;
  const minVal = 100000;

  const points = WEEKLY_REVENUE.map((d, i) => {
    const x = padL + (i * (chartW - padL - padR)) / (WEEKLY_REVENUE.length - 1);
    const ratio = (d.value - minVal) / (maxVal - minVal);
    const y = chartH - padB - ratio * (chartH - padT - padB);
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartH - padB} L ${points[0].x} ${chartH - padB} Z`;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#eeeeee]">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#e2e8f0] px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="font-['Inter',sans-serif] font-semibold text-[18px] sm:text-[22px] text-black truncate">
              {storeName || 'NamaWarung'}
            </h1>
            <span className="bg-[#a5e8b6] text-[#279141] font-semibold text-[13px] sm:text-[16px] px-3.5 sm:px-4 py-0.5 rounded-full shrink-0">
              Buka
            </span>
          </div>
          <p className="text-[12px] sm:text-[13px] font-bold text-[#64748b] mt-1">
            Kasir Bertugas:{' '}
            <span className="text-[#166534]">{session.staffName}</span> ({session.shift})
          </p>
        </div>

        <div className="flex items-center gap-2 text-[#6c6c6c] font-['Inter',sans-serif] font-semibold text-[13px] sm:text-[18px] shrink-0">
          <img src="/assets/4bb8871ef78af901.svg" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
          <span>Jumat, 16 Oktober 2026</span>
        </div>
      </header>

      {/* Dark Green Banner */}
      <div className="bg-[#166534] px-4 sm:px-8 pt-5 sm:pt-6 pb-20">
        <h2 className="font-['Inter',sans-serif] font-semibold text-[24px] sm:text-[30px] text-white">
          Ringkasan Toko
        </h2>
      </div>

      {/* Main Content overlapping banner */}
      <div className="px-4 sm:px-8 -mt-14 pb-8 flex-1 flex flex-col gap-5 sm:gap-6">
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-sm flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#475569]">
                Total Pendapatan Hari Ini
              </span>
              <span className="w-9 h-9 rounded-full bg-[#dcfce7] text-[#166534] flex items-center justify-center font-bold text-sm shrink-0">
                ↗
              </span>
            </div>
            <div className="text-[22px] sm:text-[24px] font-bold text-[#0f172a]">
              {formatRp(todayRevenue)}
            </div>
            <div className="text-[13px] text-[#64748b]">
              {14 + completedTx.length} Transaksi Berhasil
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-sm flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#475569]">Keuntungan Hari Ini</span>
              <span className="w-9 h-9 rounded-full bg-[#dcfce7] text-[#166534] flex items-center justify-center font-bold text-xs shrink-0">
                Rp
              </span>
            </div>
            <div className="text-[22px] sm:text-[24px] font-bold text-[#166534]">
              {formatRp(todayProfit)}
            </div>
            <div className="text-[13px] font-bold text-[#15803d]">
              Margin Keuntungan ~66.6%
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-sm flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#475569]">Transaksi Baru</span>
              <span className="w-9 h-9 rounded-full bg-[#f1f5f9] text-[#475569] flex items-center justify-center text-sm shrink-0">
                🧾
              </span>
            </div>
            <div className="text-[22px] sm:text-[24px] font-bold text-[#0f172a]">
              {14 + completedTx.length}{' '}
              <span className="text-[#64748b] font-bold">Pesanan</span>
            </div>
            <div className="text-[13px] text-[#64748b]">Rata-rata Rp 11.111/trx</div>
          </div>

          {/* Card 4: Low Stock Alert (opens Overlay) */}
          <button
            type="button"
            onClick={onOpenLowStockOverlay}
            className="bg-[#fff7ed] hover:bg-[#ffedd5] rounded-2xl border border-[#fed7aa] p-5 shadow-sm text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 min-h-[120px]"
          >
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-[13px] font-bold text-[#c2410c]">STOK MENIPIS</span>
              <span className="text-base shrink-0">⚠️</span>
            </div>
            <div className="text-[20px] sm:text-[22px] font-bold text-[#9a3412] leading-snug">
              {lowStockCount} Barang Butuh Restok Segera
            </div>
            <div className="text-[12px] font-bold text-[#c2410c]">
              Klik untuk lihat daftar ➔
            </div>
          </button>
        </div>

        {/* Bottom 2-column section */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1">
          {/* Revenue Chart */}
          <div className="xl:col-span-8 bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[19px] font-bold text-[#0f172a]">Grafik Pendapatan</h3>
                <p className="text-[13px] text-[#64748b]">
                  Tren penjualan harian toko KAWA
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPeriod((p) =>
                    p === '7 Hari Terakhir' ? '30 Hari Terakhir' : '7 Hari Terakhir'
                  )
                }
                className="px-4 py-2 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-bold text-[#334155] hover:bg-slate-100 cursor-pointer"
              >
                {period} ▾
              </button>
            </div>

            {/* SVG Line Chart */}
            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto min-w-[560px]">
                <defs>
                  <linearGradient id="kawaArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#166534" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#166534" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {[500, 400, 300, 200, 100].map((k) => {
                  const val = k * 1000;
                  const ratio = (val - minVal) / (maxVal - minVal);
                  const y = chartH - padB - ratio * (chartH - padT - padB);
                  return (
                    <g key={k}>
                      <text
                        x={padL - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#94a3b8] text-[11px] font-bold font-mono-num"
                      >
                        {k}k
                      </text>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                      />
                    </g>
                  );
                })}

                <path d={areaPath} fill="url(#kawaArea)" />
                <path d={linePath} fill="none" stroke="#166534" strokeWidth="3" />

                {points.map((pt) => (
                  <g key={pt.day}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={pt.highlight ? 6 : 4.5}
                      fill={pt.highlight ? '#166534' : '#ffffff'}
                      stroke="#166534"
                      strokeWidth="2.5"
                    />
                    {pt.highlight && (
                      <g transform={`translate(${pt.x - 45}, ${pt.y - 36})`}>
                        <rect width="90" height="26" rx="6" fill="#0f172a" />
                        <text
                          x="45"
                          y="17"
                          textAnchor="middle"
                          className="fill-white text-[11px] font-bold"
                        >
                          {formatRp(pt.value)}
                        </text>
                      </g>
                    )}
                    <text
                      x={pt.x}
                      y={chartH - 10}
                      textAnchor="middle"
                      className={`text-[11px] font-bold ${
                        pt.highlight ? 'fill-[#166534]' : 'fill-[#64748b]'
                      }`}
                    >
                      {pt.day}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="mt-4 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-4 py-3 text-[14px] font-bold text-[#166534]">
              Peningkatan +1.1% dibandingkan minggu sebelumnya. Puncak penjualan terjadi di akhir
              pekan.
            </div>
          </div>

          {/* Produk Terlaris */}
          <div className="xl:col-span-4 bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-[20px] font-bold text-[#0f172a]">Produk Terlaris</h3>
              <p className="text-[14px] text-[#64748b] mt-0.5 mb-5">
                Menu &amp; barang paling laku hari ini
              </p>

              <div className="space-y-3">
                {topProducts.map((item, idx) => {
                  const color = rankColors[idx] || rankColors[3];
                  const rev = (item.soldToday ?? 10) * item.price;
                  const revLabel =
                    rev >= 1000 ? `Rp ${Math.round(rev / 1000)}rb` : formatRp(rev);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#e2e8f0] p-3.5 flex items-center justify-between gap-3 hover:border-[#cbd5e1] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl ${color.bg} ${color.text} font-bold text-[16px] flex items-center justify-center shrink-0`}
                        >
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[13px] text-[#0f172a] leading-snug">
                            {item.name}
                          </div>
                          <div className="text-[11px] font-bold mt-0.5 whitespace-nowrap">
                            <span className={color.text}>{item.soldToday} Terjual</span>{' '}
                            <span className="text-[#64748b]">• {item.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="font-bold text-[14px] text-[#0f172a] shrink-0">
                        {revLabel}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('laporan')}
              className="mt-5 w-full h-11 px-3 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[13px] whitespace-nowrap transition-colors cursor-pointer"
            >
              Lihat Semua Laporan Penjualan Produk ➔
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
