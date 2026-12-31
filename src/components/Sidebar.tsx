import { useState } from 'react';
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
  icon: string;
  roles: StaffRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Beranda',
    icon: '📊',
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko'],
  },
  {
    id: 'kasir',
    label: 'Kasir / Pembayaran',
    shortLabel: 'Kasir',
    icon: '🧾',
    roles: ['Admin', 'Supervisor', 'Kasir Toko'],
  },
  {
    id: 'stok',
    label: 'Stok Barang',
    shortLabel: 'Stok',
    icon: '📦',
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko'],
  },
  {
    id: 'gudang',
    label: 'Menu Gudang',
    shortLabel: 'Gudang',
    icon: '🏭',
    roles: ['Admin', 'Supervisor', 'Staff Gudang'],
  },
  {
    id: 'supervisor',
    label: 'Menu Supervisor',
    shortLabel: 'Approval',
    icon: '🛡️',
    roles: ['Admin', 'Supervisor'],
  },
  {
    id: 'laporan',
    label: 'Laporan Keuangan',
    shortLabel: 'Laporan',
    icon: '📈',
    roles: ['Admin', 'Supervisor'],
  },
  {
    id: 'riwayat',
    label: 'Riwayat Transaksi',
    shortLabel: 'Riwayat',
    icon: '🕒',
    roles: ['Admin', 'Supervisor', 'Kasir Toko'],
  },
  {
    id: 'admin',
    label: 'Panel Admin',
    shortLabel: 'Admin',
    icon: '👑',
    roles: ['Admin'],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    shortLabel: 'Setelan',
    icon: '⚙️',
    roles: ['Admin', 'Supervisor', 'Kasir Toko', 'Staff Gudang'],
  },
  {
    id: 'pengguna',
    label: 'Portal Pengguna',
    shortLabel: 'Katalog',
    icon: '🛍️',
    roles: ['Admin', 'Supervisor', 'Staff Gudang', 'Kasir Toko', 'Pengguna'],
  },
];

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
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center text-[#0f172a] font-bold text-xl cursor-pointer shrink-0"
          >
            ☰
          </button>
          <button
            type="button"
            onClick={() => handleNavClick(role === 'Pengguna' ? 'pengguna' : 'dashboard')}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <KawaLogo size={36} />
            <div className="min-w-0">
              <div className="font-bold text-[15px] leading-none text-black">KAWA</div>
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
            className="min-h-[40px] px-2.5 rounded-xl bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[12px] cursor-pointer"
          >
            📲 Pasang
          </button>
          {role !== 'Pengguna' && (
            <button
              type="button"
              onClick={() => handleNavClick('kasir')}
              className="min-h-[40px] px-3 rounded-xl bg-[#279141] text-white font-bold text-[12px] cursor-pointer"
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
                  <div className="font-bold text-[20px] leading-none text-black">KAWA</div>
                  <div className="font-bold text-[11px] text-[#166534] mt-0.5">
                    {staffName} ({role})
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

            <nav className="flex flex-col gap-2 flex-1">
              {visibleItems.map((item) => {
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`min-h-[48px] w-full rounded-[10px] px-4 py-2 flex items-center gap-3 transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#279141] text-white shadow-sm'
                        : 'bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0]'
                    }`}
                  >
                    <span className="text-lg shrink-0">{item.icon}</span>
                    <span className="font-bold text-[14px] leading-snug break-words">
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
                className="w-full min-h-[44px] rounded-xl bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[13px] cursor-pointer"
              >
                📲 Pasang Shortcut Aplikasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] font-bold text-[13px] cursor-pointer"
              >
                🚪 Keluar / Ganti Akun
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
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                active ? 'bg-[#f0fdf4] text-[#166534]' : 'text-[#64748b]'
              }`}
            >
              <span className="text-base leading-none">{item.icon}</span>
              <span className="text-[10px] font-bold leading-tight text-center break-words">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar (lg+) */}
      <aside
        className={`hidden lg:flex shrink-0 bg-white border-r-2 border-[#919191] min-h-screen flex-col py-6 select-none transition-all ${
          collapsed ? 'w-[92px] px-3' : 'w-[275px] xl:w-[300px] px-4'
        }`}
      >
        {/* Brand Header + Collapse Toggle */}
        <div className="flex items-center justify-between gap-2 mb-6 px-1">
          <button
            type="button"
            onClick={() => handleNavClick(role === 'Pengguna' ? 'pengguna' : 'dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer group min-w-0"
          >
            <KawaLogo size={collapsed ? 48 : 54} />
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-['Inter',sans-serif] font-bold text-[28px] leading-none text-black tracking-tight">
                  KAWA
                </div>
                <div className="font-bold text-[10px] text-[#525252] tracking-wide mt-1">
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
            className="w-9 h-9 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#334155] font-bold text-sm flex items-center justify-center cursor-pointer shrink-0"
          >
            {collapsed ? '»' : '«'}
          </button>
        </div>

        {/* Active Role Badge */}
        {!collapsed && (
          <div className="mb-5 px-3 py-2.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[12px]">
            <div className="font-bold text-[#166534] break-words">{staffName}</div>
            <div className="text-[#475569] font-semibold">Peran: {role}</div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex flex-col gap-2.5 flex-1 overflow-y-auto pr-0.5">
          {visibleItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => handleNavClick(item.id)}
                className={`min-h-[50px] w-full rounded-[10px] px-3.5 py-2 flex items-center gap-3 transition-colors cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#279141]/40 ${
                  collapsed ? 'justify-center' : ''
                } ${
                  active
                    ? 'bg-[#279141] text-white shadow-sm'
                    : 'bg-[#e5e5e5]/75 text-[#525252] hover:bg-[#dcdcdc]'
                }`}
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                {!collapsed && (
                  <span className="font-['Inter',sans-serif] font-bold text-[15px] leading-snug break-words">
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
            className={`w-full min-h-[42px] rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <span>📲</span>
            {!collapsed && <span>Pasang Shortcut</span>}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Pintasan Keyboard (F1-F8)"
            className={`w-full min-h-[42px] rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <span>⌨️</span>
            {!collapsed && <span>Pintasan (F1–F8)</span>}
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar / Ganti Akun"
            className={`w-full min-h-[42px] rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] font-bold text-[12px] px-3 flex items-center gap-2 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <span>🚪</span>
            {!collapsed && <span>Keluar / Ganti Akun</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
