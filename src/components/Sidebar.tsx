import { useState } from 'react';
import {
  Crown,
  Download,
  Factory,
  Keyboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { KawaLogo } from './KawaLogo';
import type { ScreenId, StaffRole } from '../types';

interface SidebarProps {
  activeScreen: ScreenId;
  role: StaffRole;
  staffName: string;
  onNavigate: (screen: ScreenId) => void;
  onOpenPwaInstall: () => void;
  onOpenShortcuts: () => void;
  onLogout: () => void;
}

interface NavItem {
  id: ScreenId;
  label: string;
  shortLabel: string;
  activeIcon?: string;
  inactiveIcon?: string;
  lucideIcon?: 'gudang' | 'supervisor' | 'admin' | 'pengguna';
  invertWhenActive?: boolean;
  roles: StaffRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Beranda',
    activeIcon: '/assets/49d1f43e88c21232.svg',
    inactiveIcon: '/assets/2d4e0b2a33e7c7f2.svg',
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko'],
  },
  {
    id: 'kasir',
    label: 'Kasir',
    shortLabel: 'Kasir',
    activeIcon: '/assets/2a355ab5bb78ed0e.svg',
    inactiveIcon: '/assets/6e45105ae6ef9158.svg',
    roles: ['Admin', 'Supervisor', 'Kasir Toko'],
  },
  {
    id: 'stok',
    label: 'Stok Barang',
    shortLabel: 'Stok',
    activeIcon: '/assets/a41d58596c77e7e0.svg',
    inactiveIcon: '/assets/a41d58596c77e7e0.svg',
    invertWhenActive: true,
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko'],
  },
  {
    id: 'laporan',
    label: 'Laporan Keuangan',
    shortLabel: 'Laporan',
    activeIcon: '/assets/64cd0fdd2e125852.svg',
    inactiveIcon: '/assets/1d7cd4b8054a7b21.svg',
    roles: ['Admin', 'Supervisor'],
  },
  {
    id: 'riwayat',
    label: 'Riwayat Transaksi',
    shortLabel: 'Riwayat',
    activeIcon: '/assets/d5b294a32856deb7.svg',
    inactiveIcon: '/assets/d5b294a32856deb7.svg',
    invertWhenActive: true,
    roles: ['Admin', 'Supervisor', 'Kasir Toko'],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    shortLabel: 'Setelan',
    activeIcon: '/assets/5d5fe4fe9cb5f06b.svg',
    inactiveIcon: '/assets/5d5fe4fe9cb5f06b.svg',
    invertWhenActive: true,
    roles: ['Admin', 'Supervisor', 'Kasir Toko', 'Staff Gudang'],
  },
  {
    id: 'gudang',
    label: 'Menu Gudang',
    shortLabel: 'Gudang',
    lucideIcon: 'gudang',
    roles: ['Admin', 'Supervisor', 'Staff Gudang'],
  },
  {
    id: 'supervisor',
    label: 'Supervisor',
    shortLabel: 'Approval',
    lucideIcon: 'supervisor',
    roles: ['Admin', 'Supervisor'],
  },
  {
    id: 'admin',
    label: 'Panel Admin',
    shortLabel: 'Admin',
    lucideIcon: 'admin',
    roles: ['Admin'],
  },
  {
    id: 'pengguna',
    label: 'Portal Pengguna',
    shortLabel: 'Katalog',
    lucideIcon: 'pengguna',
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko', 'Pengguna'],
  },
];

function renderNavIcon(item: NavItem, active: boolean, sizeClass = 'w-6 h-6') {
  if (item.activeIcon && item.inactiveIcon) {
    return (
      <img
        src={active ? item.activeIcon : item.inactiveIcon}
        alt=""
        className={`${sizeClass} object-contain shrink-0 ${
          active && item.invertWhenActive ? 'brightness-0 invert' : ''
        }`}
      />
    );
  }
  const colorClass = active ? 'text-white' : 'text-[#7d7d7d]';
  switch (item.lucideIcon) {
    case 'gudang':
      return <Factory className={`${sizeClass} shrink-0 ${colorClass}`} />;
    case 'supervisor':
      return <ShieldCheck className={`${sizeClass} shrink-0 ${colorClass}`} />;
    case 'admin':
      return <Crown className={`${sizeClass} shrink-0 ${colorClass}`} />;
    default:
      return <ShoppingBag className={`${sizeClass} shrink-0 ${colorClass}`} />;
  }
}

export function Sidebar({
  activeScreen,
  role,
  staffName,
  onNavigate,
  onOpenPwaInstall,
  onOpenShortcuts,
  onLogout,
}: SidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const isNavActive = (id: ScreenId) =>
    activeScreen === id || (activeScreen === 'struk' && id === 'kasir');

  const handleNavClick = (id: ScreenId) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  const activeLabel =
    NAV_ITEMS.find((item) => isNavActive(item.id))?.label || 'KAWA POS';

  const bottomItems = visibleItems.slice(0, 5);

  return (
    <>
      {/* Mobile Sticky Top Header (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#e2e8f0] px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={() => setDrawerOpen(true)}
            className="min-w-[44px] min-h-[44px] rounded-[10px] bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center text-[#0f172a] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNavClick(role === 'Pengguna' ? 'pengguna' : 'dashboard')}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <KawaLogo size={36} />
            <div className="min-w-0">
              <div className="font-['Inter',sans-serif] font-bold text-[16px] leading-none text-black">
                KAWA
              </div>
              <div className="text-[11px] font-bold text-[#166534] break-words mt-0.5">
                {activeLabel}
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPwaInstall}
            aria-label="Pasang shortcut aplikasi"
            className="min-h-[40px] px-2.5 rounded-[10px] bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Pasang</span>
          </button>
          {role !== 'Pengguna' && (
            <button
              type="button"
              onClick={() => handleNavClick('kasir')}
              className="min-h-[40px] px-3 rounded-[10px] bg-[#279141] text-white font-bold text-[12px] cursor-pointer"
            >
              + Kasir
            </button>
          )}
        </div>
      </div>

      {/* Mobile Slide-Out Drawer (< lg) */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[290px] max-w-[85vw] bg-white h-full flex flex-col px-4 py-5 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between mb-5 px-1">
              <div className="flex items-center gap-3">
                <KawaLogo size={44} />
                <div>
                  <div className="font-['Inter',sans-serif] font-bold text-[22px] leading-none text-black">
                    KAWA
                  </div>
                  <div className="font-bold text-[11px] text-[#166534] mt-0.5">
                    {staffName} ({role})
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-[10px] bg-[#f1f5f9] text-[#334155] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-2.5 flex-1">
              {visibleItems.map((item) => {
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`min-h-[50px] w-full rounded-[10px] px-4 py-2 flex items-center gap-3.5 transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#279141] text-white shadow-sm'
                        : 'bg-[#d9d9d9]/50 text-[#7d7d7d] hover:bg-[#d9d9d9]/80'
                    }`}
                  >
                    {renderNavIcon(item, active, 'w-6 h-6')}
                    <span className="font-['Inter',sans-serif] font-bold text-[15px] leading-snug break-words">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 mt-4 border-t border-[#e2e8f0] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenPwaInstall();
                }}
                className="w-full min-h-[44px] rounded-[10px] bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] font-bold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Pasang Shortcut Aplikasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="w-full min-h-[44px] rounded-[10px] bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar / Ganti Akun</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Navigasi Cepat"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#e2e8f0] px-1.5 py-1.5 grid gap-1 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
        style={{ gridTemplateColumns: `repeat(${bottomItems.length}, minmax(0, 1fr))` }}
      >
        {bottomItems.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`min-h-[48px] rounded-[10px] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                active ? 'bg-[#279141] text-white' : 'text-[#64748b]'
              }`}
            >
              {renderNavIcon(item, active, 'w-5 h-5')}
              <span className="text-[10px] font-bold leading-tight text-center break-words">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar (lg+) — Authentic Figma KAWA Proportions */}
      <aside
        className={`hidden lg:flex shrink-0 bg-white border-r-2 border-[#919191] min-h-screen flex-col py-7 select-none transition-all ${
          collapsed ? 'w-[92px] px-3' : 'w-[285px] xl:w-[320px] px-4'
        }`}
      >
        {/* Brand Header + Collapse Toggle */}
        <div className="flex items-center justify-between gap-2 mb-7 px-1">
          <button
            type="button"
            onClick={() => handleNavClick(role === 'Pengguna' ? 'pengguna' : 'dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer group min-w-0"
          >
            <KawaLogo size={collapsed ? 48 : 60} />
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-['Inter',sans-serif] font-bold text-[32px] leading-none text-black tracking-tight">
                  KAWA
                </div>
                <div className="font-bold text-[11px] text-[#525252] tracking-wide mt-1">
                  POINT OF SALE SYSTEM
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Perlebar sidebar' : 'Perkecil sidebar'}
            title={collapsed ? 'Perlebar sidebar' : 'Perkecil sidebar'}
            className="w-8 h-8 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#525252] font-bold text-sm flex items-center justify-center cursor-pointer shrink-0"
          >
            {collapsed ? '»' : '«'}
          </button>
        </div>

        {/* Active Role Badge */}
        {!collapsed && (
          <div className="mb-5 px-3.5 py-2.5 rounded-[10px] bg-[#f0fdf4] border border-[#bbf7d0] text-[12px]">
            <div className="font-bold text-[#166534] break-words">{staffName}</div>
            <div className="text-[#475569] font-semibold">Role: {role}</div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex flex-col gap-3 flex-1 overflow-y-auto pr-0.5">
          {visibleItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => handleNavClick(item.id)}
                className={`min-h-[54px] w-full rounded-[10px] px-4 py-2 flex items-center gap-3.5 transition-colors cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#279141]/40 ${
                  collapsed ? 'justify-center' : ''
                } ${
                  active
                    ? 'bg-[#279141] text-white shadow-sm'
                    : 'bg-[#d9d9d9]/50 text-[#7d7d7d] hover:bg-[#d9d9d9]/80'
                }`}
              >
                {renderNavIcon(item, active, 'w-6 h-6')}
                {!collapsed && (
                  <span className="font-['Inter',sans-serif] font-bold text-[17px] leading-snug break-words">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Utilities */}
        <div className="pt-4 mt-4 border-t border-[#e2e8f0] space-y-2">
          <button
            type="button"
            onClick={onOpenPwaInstall}
            title="Pasang Shortcut Aplikasi"
            className={`w-full min-h-[40px] rounded-[10px] bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Pasang Shortcut</span>}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Pintasan Keyboard (F1-F8)"
            className={`w-full min-h-[40px] rounded-[10px] bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Keyboard className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Pintasan (F1–F8)</span>}
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar / Ganti Akun"
            className={`w-full min-h-[40px] rounded-[10px] bg-[#fee2e2] hover:bg-[#fecaca] border border-[#fca5a5] text-[#b91c1c] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Keluar / Ganti Akun</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
