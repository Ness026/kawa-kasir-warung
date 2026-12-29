import { useState } from 'react';
import type { ScreenId } from '../types';

interface SidebarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: {
  id: ScreenId;
  label: string;
  shortLabel: string;
  activeIcon: string;
  inactiveIcon: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Beranda',
    activeIcon: '/assets/49d1f43e88c21232.svg',
    inactiveIcon: '/assets/2d4e0b2a33e7c7f2.svg',
  },
  {
    id: 'kasir',
    label: 'Kasir',
    shortLabel: 'Kasir',
    activeIcon: '/assets/2a355ab5bb78ed0e.svg',
    inactiveIcon: '/assets/6e45105ae6ef9158.svg',
  },
  {
    id: 'stok',
    label: 'Stok Barang',
    shortLabel: 'Stok',
    activeIcon: '/assets/a41d58596c77e7e0.svg',
    inactiveIcon: '/assets/a41d58596c77e7e0.svg',
  },
  {
    id: 'laporan',
    label: 'Laporan Keuangan',
    shortLabel: 'Laporan',
    activeIcon: '/assets/64cd0fdd2e125852.svg',
    inactiveIcon: '/assets/1d7cd4b8054a7b21.svg',
  },
  {
    id: 'riwayat',
    label: 'Riwayat Transaksi',
    shortLabel: 'Riwayat',
    activeIcon: '/assets/d5b294a32856deb7.svg',
    inactiveIcon: '/assets/d5b294a32856deb7.svg',
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    shortLabel: 'Setelan',
    activeIcon: '/assets/5d5fe4fe9cb5f06b.svg',
    inactiveIcon: '/assets/5d5fe4fe9cb5f06b.svg',
  },
];

export function Sidebar({ activeScreen, onNavigate }: SidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isNavActive = (id: ScreenId) =>
    activeScreen === id || (activeScreen === 'struk' && id === 'kasir');

  const handleNavClick = (id: ScreenId) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  const activeLabel =
    NAV_ITEMS.find((item) => isNavActive(item.id))?.label || 'KAWA POS';

  return (
    <>
      {/* Mobile Sticky Top Header (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#e2e8f0] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={() => setDrawerOpen(true)}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center text-[#0f172a] font-bold text-xl cursor-pointer shrink-0"
          >
            ☰
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <img
              src="/assets/847dbe8ab50db878.svg"
              alt="KAWA"
              className="w-9 h-9 shrink-0"
            />
            <div className="min-w-0">
              <div className="font-bold text-[15px] leading-none text-black">KAWA</div>
              <div className="text-[11px] font-bold text-[#166534] truncate mt-0.5">
                {activeLabel}
              </div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNavClick('kasir')}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#279141] text-white font-bold text-[12px] shrink-0 cursor-pointer"
        >
          + Kasir
        </button>
      </div>

      {/* Mobile Slide-Out Drawer (< lg) */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[82vw] bg-white h-full flex flex-col px-4 py-6 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between mb-6 px-2">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/847dbe8ab50db878.svg"
                  alt="KAWA Logo"
                  className="w-11 h-11 shrink-0"
                />
                <div>
                  <div className="font-bold text-[22px] leading-none text-black">KAWA</div>
                  <div className="font-bold text-[10px] text-[#525252] mt-0.5">
                    POINT OF SALE
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#f1f5f9] text-[#334155] font-bold text-lg flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <nav className="flex flex-col gap-2.5 flex-1">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`min-h-[50px] w-full rounded-[10px] px-4 flex items-center gap-3.5 transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#279141] text-white shadow-sm'
                        : 'bg-[#e5e5e5]/75 text-[#525252] hover:bg-[#dcdcdc]'
                    }`}
                  >
                    <img
                      src={active ? item.activeIcon : item.inactiveIcon}
                      alt=""
                      className={`w-6 h-6 object-contain shrink-0 ${
                        active &&
                        item.id !== 'dashboard' &&
                        item.id !== 'kasir' &&
                        item.id !== 'laporan'
                          ? 'brightness-0 invert'
                          : ''
                      }`}
                    />
                    <span className="font-bold text-[16px] leading-tight truncate">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Navigasi Cepat"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#e2e8f0] px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                active ? 'bg-[#f0fdf4] text-[#166534]' : 'text-[#64748b]'
              }`}
            >
              <img
                src={active ? item.activeIcon : item.inactiveIcon}
                alt=""
                className={`w-5 h-5 object-contain ${
                  active ? '' : 'opacity-65'
                }`}
              />
              <span className="text-[10px] font-bold leading-none truncate max-w-full">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar (lg+) */}
      <aside className="hidden lg:flex w-[280px] xl:w-[320px] shrink-0 bg-white border-r-2 border-[#919191] min-h-screen flex-col px-4 py-8 select-none">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-3.5 px-3 mb-10 text-left cursor-pointer group"
        >
          <img
            src="/assets/847dbe8ab50db878.svg"
            alt="KAWA Logo"
            className="w-[62px] h-[62px] shrink-0 transition-transform group-hover:scale-105"
          />
          <div>
            <div className="font-['Inter',sans-serif] font-bold text-[32px] leading-none text-black tracking-tight">
              KAWA
            </div>
            <div className="font-bold text-[11px] text-[#525252] tracking-wide mt-1">
              POINT OF SALE SYSTEM
            </div>
          </div>
        </button>

        <nav className="flex flex-col gap-3.5 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`h-[58px] w-full rounded-[10px] px-5 flex items-center gap-4 transition-colors cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#279141]/40 ${
                  active
                    ? 'bg-[#279141] text-white shadow-sm'
                    : 'bg-[#e5e5e5]/75 text-[#7d7d7d] hover:bg-[#dcdcdc]'
                }`}
              >
                <img
                  src={active ? item.activeIcon : item.inactiveIcon}
                  alt=""
                  className={`w-7 h-7 object-contain shrink-0 ${
                    active &&
                    item.id !== 'dashboard' &&
                    item.id !== 'kasir' &&
                    item.id !== 'laporan'
                      ? 'brightness-0 invert'
                      : ''
                  }`}
                />
                <span className="font-['Inter',sans-serif] font-bold text-[18px] leading-tight truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
