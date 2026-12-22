import type { ScreenId } from '../types';

interface SidebarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: {
  id: ScreenId;
  label: string;
  activeIcon: string;
  inactiveIcon: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    activeIcon: '/assets/49d1f43e88c21232.svg',
    inactiveIcon: '/assets/2d4e0b2a33e7c7f2.svg',
  },
  {
    id: 'kasir',
    label: 'Kasir',
    activeIcon: '/assets/2a355ab5bb78ed0e.svg',
    inactiveIcon: '/assets/6e45105ae6ef9158.svg',
  },
  {
    id: 'stok',
    label: 'Stok Barang',
    activeIcon: '/assets/a41d58596c77e7e0.svg',
    inactiveIcon: '/assets/a41d58596c77e7e0.svg',
  },
  {
    id: 'laporan',
    label: 'Laporan Keuangan',
    activeIcon: '/assets/64cd0fdd2e125852.svg',
    inactiveIcon: '/assets/1d7cd4b8054a7b21.svg',
  },
  {
    id: 'riwayat',
    label: 'Riwayat Transaksi',
    activeIcon: '/assets/d5b294a32856deb7.svg',
    inactiveIcon: '/assets/d5b294a32856deb7.svg',
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    activeIcon: '/assets/5d5fe4fe9cb5f06b.svg',
    inactiveIcon: '/assets/5d5fe4fe9cb5f06b.svg',
  },
];

export function Sidebar({ activeScreen, onNavigate }: SidebarProps) {
  return (
    <aside className="w-[300px] xl:w-[340px] shrink-0 bg-white border-r-2 border-[#919191] min-h-screen flex flex-col px-4 py-8 select-none">
      {/* Brand Logo */}
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-3.5 px-3 mb-10 text-left cursor-pointer group"
      >
        <img
          src="/assets/847dbe8ab50db878.svg"
          alt="KAWA Logo"
          className="w-[68px] h-[68px] shrink-0 transition-transform group-hover:scale-105"
        />
        <div>
          <div className="font-['Inter',sans-serif] font-bold text-[34px] leading-none text-black tracking-tight">
            KAWA
          </div>
          <div className="font-bold text-[12px] text-[#525252] tracking-wide mt-1">
            POINT OF SALE SYSTEM
          </div>
        </div>
      </button>

      {/* Navigation Buttons */}
      <nav className="flex flex-col gap-4 flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            activeScreen === item.id ||
            (activeScreen === 'struk' && item.id === 'kasir');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`h-[62px] w-full rounded-[10px] px-5 flex items-center gap-4 transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-[#279141] text-white shadow-sm'
                  : 'bg-[#e5e5e5]/75 text-[#7d7d7d] hover:bg-[#dcdcdc]'
              }`}
            >
              <img
                src={isActive ? item.activeIcon : item.inactiveIcon}
                alt=""
                className={`w-7 h-7 object-contain shrink-0 ${
                  isActive && item.id !== 'dashboard' && item.id !== 'kasir' && item.id !== 'laporan'
                    ? 'brightness-0 invert'
                    : ''
                }`}
              />
              <span className="font-['Inter',sans-serif] font-bold text-[19px] leading-tight truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
