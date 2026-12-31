import { useRef, useState } from 'react';
import { Download, Lock, QrCode, ShoppingBag, User } from 'lucide-react';
import { KawaLogo } from '../components/KawaLogo';
import type { StaffAccount, StaffRole, StaffSession } from '../types';

interface LoginStaffScreenProps {
  accounts: StaffAccount[];
  onLogin: (session: StaffSession) => void;
  onEnterCustomerPortal: () => void;
  onOpenPwaInstall: () => void;
}

const ROLES: { id: StaffRole; label: string }[] = [
  { id: 'Kasir Toko', label: 'Kasir Toko' },
  { id: 'Staff Gudang', label: 'Staff Gudang' },
  { id: 'Supervisor', label: 'Supervisor' },
  { id: 'Admin', label: 'Admin' },
];

const SHIFTS: {
  name: 'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)';
  shortName: string;
  hours: string;
}[] = [
  {
    name: 'Shift 1 (Pagi - Siang)',
    shortName: 'Shift 1 (08:00-16:00)',
    hours: 'Jam Kerja: 08:00 - 16:00 WIB',
  },
  {
    name: 'Shift 2 (Siang - Malam)',
    shortName: 'Shift 2 (16:00-00:00)',
    hours: 'Jam Kerja: 16:00 - 00:00 WIB',
  },
];

function formatThousands(digitsOnly: string): string {
  const clean = digitsOnly.replace(/\D/g, '');
  if (!clean) return '';
  return Number(clean).toLocaleString('id-ID');
}

export function LoginStaffScreen({
  accounts,
  onLogin,
  onEnterCustomerPortal,
  onOpenPwaInstall,
}: LoginStaffScreenProps) {
  const [role, setRole] = useState<StaffRole>('Kasir Toko');
  const [shift, setShift] = useState<'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)'>(
    'Shift 1 (Pagi - Siang)'
  );
  const [staffId, setStaffId] = useState('KW-KSR-0891 (Rizky Pratama)');
  const [pin, setPin] = useState<string[]>(['1', '2', '3', '4', '5', '6']);
  const [showPin, setShowPin] = useState(false);
  const [initialCash, setInitialCash] = useState('500.000');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);

  const pinString = pin.join('');
  const isStaffValid = staffId.trim().length > 0;
  const isPinComplete = pinString.length === 6 && /^\d{6}$/.test(pinString);
  const canSubmit = isStaffValid && isPinComplete;

  const focusPinBox = (index: number) => {
    const el = pinRefs.current[index];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const handlePinChange = (index: number, rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '');
    if (!digits) {
      const next = [...pin];
      next[index] = '';
      setPin(next);
      return;
    }

    if (digits.length > 1) {
      const next = [...pin];
      for (let i = 0; i < digits.length && index + i < 6; i++) {
        next[index + i] = digits[i];
      }
      setPin(next);
      setErrorMsg(null);
      focusPinBox(Math.min(5, index + digits.length));
      return;
    }

    const next = [...pin];
    next[index] = digits;
    setPin(next);
    setErrorMsg(null);
    if (index < 5) focusPinBox(index + 1);
  };

  const handlePinKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...pin];
      if (next[index]) {
        next[index] = '';
        setPin(next);
      } else if (index > 0) {
        next[index - 1] = '';
        setPin(next);
        focusPinBox(index - 1);
      }
      return;
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusPinBox(index - 1);
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      focusPinBox(index + 1);
    }
  };

  const handlePinPaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = [...pin];
    const startIdx = pasted.length === 6 ? 0 : index;
    for (let i = 0; i < pasted.length && startIdx + i < 6; i++) {
      next[startIdx + i] = pasted[i];
    }
    setPin(next);
    setErrorMsg(null);
    focusPinBox(Math.min(5, startIdx + pasted.length));
  };

  const handleClearPin = () => {
    setPin(['', '', '', '', '', '']);
    setErrorMsg(null);
    focusPinBox(0);
  };

  const applyDemoAccount = (acc: StaffAccount) => {
    setRole(acc.role);
    setShift(acc.shift);
    setStaffId(`${acc.staffId} (${acc.name})`);
    setPin(acc.pin.split('').slice(0, 6));
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStaffValid) {
      setErrorMsg('ID Staff tidak boleh kosong.');
      return;
    }
    if (!isPinComplete) {
      setErrorMsg('Masukkan 6 digit PIN otorisasi dengan lengkap.');
      const firstEmpty = pin.findIndex((d) => !d);
      focusPinBox(firstEmpty >= 0 ? firstEmpty : 0);
      return;
    }

    const codePrefix = staffId.split('(')[0].trim();
    const matched = accounts.find(
      (a) =>
        a.staffId.toLowerCase() === codePrefix.toLowerCase() ||
        `${a.staffId} (${a.name})`.toLowerCase() === staffId.trim().toLowerCase()
    );

    if (matched) {
      if (!matched.active) {
        setErrorMsg(`Akun ${matched.name} sedang dinonaktifkan oleh Admin.`);
        return;
      }
      if (matched.pin !== pinString) {
        setErrorMsg(`PIN salah untuk akun ${matched.name}. (Demo PIN: ${matched.pin})`);
        return;
      }
    }

    setErrorMsg(null);
    const numericCash = Number(initialCash.replace(/\D/g, '')) || 0;
    const matchName = staffId.match(/\(([^)]+)\)/);
    onLogin({
      role: matched ? matched.role : role,
      staffId: staffId.trim(),
      staffName: matched ? matched.name : matchName ? matchName[1] : staffId.trim(),
      shift,
      initialCash: numericCash,
      openedAt: new Date().toTimeString().slice(0, 5) + ' WIB',
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#f8fafc] overflow-x-hidden">
      {/* Mobile Compact Header (< lg) */}
      <div className="lg:hidden bg-[#166534] text-white px-4 py-5 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/5" />
        <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <KawaLogo size={44} />
            <div>
              <div className="text-[20px] font-bold leading-none">KAWA</div>
              <div className="text-[10px] font-bold text-[#86efac] tracking-wider mt-0.5">
                POINT OF SALE SYSTEM
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPwaInstall}
            className="min-h-[40px] px-3 rounded-xl bg-white/15 border border-white/20 text-white font-bold text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Pasang</span>
          </button>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-2">
          {SHIFTS.map((item) => {
            const selected = shift === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setShift(item.name)}
                className={`min-h-[44px] rounded-xl px-3 py-2 border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-white/15 border-[#4ade80] text-white'
                    : 'bg-white/5 border-white/15 text-[#cbd5e1] hover:bg-white/10'
                }`}
              >
                <div className="text-[11px] font-bold text-[#86efac] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                  SHIFT AKTIF
                </div>
                <div className="text-[12px] font-bold break-words mt-0.5">{item.shortName}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Left Brand & Shift Panel (lg+) — Authentic Figma KAWA #166534 */}
      <div className="hidden lg:flex lg:w-[36%] lg:min-w-[380px] bg-[#166534] text-white p-10 flex-col justify-between relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-white/5" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-5">
            <KawaLogo size={56} />
            <div>
              <h1 className="text-[28px] font-bold leading-none tracking-tight">KAWA</h1>
              <p className="text-[12px] font-bold text-[#86efac] tracking-wider mt-1">
                POINT OF SALE SYSTEM
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-10">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 text-[13px] font-bold text-[#e2e8f0]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80]" />
              Outlet Pusat: POSS#01
            </span>
            <button
              type="button"
              onClick={onOpenPwaInstall}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full px-3.5 py-1.5 text-[12px] font-bold text-[#e2e8f0] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Pasang App</span>
            </button>
          </div>

          <div className="mb-8">
            <h2 className="text-[34px] font-bold leading-tight">
              Selamat Datang,
              <br />
              Tim Kasir KAWA
            </h2>
            <p className="text-[15px] text-[#cbd5e1] mt-3 leading-relaxed max-w-sm">
              Buka shift kasir harian, verifikasi modal fisik kas, dan layani pelanggan dengan
              cepat &amp; akurat.
            </p>
          </div>

          <div className="space-y-4">
            {SHIFTS.map((item) => {
              const selected = shift === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setShift(item.name)}
                  className={`w-full text-left rounded-2xl p-5 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-white/15 border-[#4ade80] shadow-lg'
                      : 'bg-white/5 border-white/15 hover:bg-white/10'
                  }`}
                >
                  <div className="inline-flex items-center gap-2 bg-[#16a34a]/30 border border-[#86efac]/30 rounded-full px-3 py-1 mb-3">
                    <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                    <span className="text-[11px] font-bold text-[#86efac] tracking-wide">
                      SHIFT AKTIF
                    </span>
                  </div>
                  <div className="text-[18px] font-bold text-white">{item.name}</div>
                  <div className="text-[13px] text-[#a7f3d0] mt-0.5">{item.hours}</div>
                  <div className="h-px bg-white/15 my-3" />
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#94a3b8]">Status Drawer Kas: Siap Diterima</span>
                    <span className="font-bold text-[#4ade80]">Online Synced ●</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 text-[13px] pt-6">
          <span className="text-[#6ee7b7] font-medium">KAWA POS Terminal v2.5.0</span>{' '}
          <span className="text-[#94a3b8]">• Secure Cash Register</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex flex-col px-4 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[15px] font-bold mb-4 lg:mb-6">
          <span className="text-[#64748b]">Kamis, 31 Desember 2026</span>
          <span className="text-[#166534]">Terminal ID: POS-JKT-04</span>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[660px] bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-sm p-5 sm:p-9"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-[24px] sm:text-[28px] font-bold text-[#0f172a]">
                  Login Staff &amp; Kasir
                </h2>
                <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
                  Pilih role, masukkan ID Staff dan PIN untuk otorisasi mesin kasir.
                </p>
              </div>
              <button
                type="button"
                onClick={onEnterCustomerPortal}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] font-bold text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Portal Pengguna</span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-3 text-[13px] font-bold text-[#b91c1c]"
              >
                {errorMsg}
              </div>
            )}

            {/* Role Selection */}
            <div className="mb-5">
              <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2">
                PILIH ROLE / DIVISI
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ROLES.map((r) => {
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`min-h-[46px] rounded-xl border px-3 py-2 flex items-center gap-2 font-bold text-[13px] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#166534]/30 ${
                        active
                          ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                          : 'bg-[#f8fafc] border-[#e2e8f0] text-[#64748b] hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          active ? 'bg-[#166534]' : 'bg-[#94a3b8]'
                        }`}
                      />
                      <span className="break-words text-left">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Staff ID */}
            <div className="mb-5">
              <label
                htmlFor="staff-id-input"
                className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2"
              >
                ID STAFF / SCAN KARTU KARYAWAN
              </label>
              <div className="min-h-[50px] rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 flex items-center gap-3 focus-within:border-[#166534] focus-within:ring-2 focus-within:ring-[#166534]/20 focus-within:bg-white transition-colors">
                <User className="w-4 h-4 text-[#64748b] shrink-0" />
                <input
                  id="staff-id-input"
                  type="text"
                  value={staffId}
                  onChange={(e) => {
                    setStaffId(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Contoh: KW-KSR-0891 (Rizky Pratama)"
                  className="flex-1 min-w-0 bg-transparent font-bold text-[14px] sm:text-[15px] text-[#0f172a] outline-none"
                />
                <QrCode className="w-5 h-5 text-[#64748b] shrink-0" />
              </div>
            </div>

            {/* Native 6-digit PIN */}
            <div className="mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase">
                  PIN OTORISASI (6 DIGIT)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearPin}
                    className="text-[12px] font-bold text-[#64748b] hover:text-[#b91c1c] px-2 py-1 rounded-md cursor-pointer"
                  >
                    Bersihkan
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    className="text-[12px] font-bold text-[#166534] hover:underline px-2 py-1 rounded-md cursor-pointer"
                  >
                    {showPin ? 'Sembunyikan PIN' : 'Lihat PIN'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-6 gap-2 sm:gap-3">
                {pin.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      pinRefs.current[idx] = el;
                    }}
                    id={`pin-box-${idx}`}
                    aria-label={`Digit PIN ke-${idx + 1}`}
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    value={digit}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => handlePinChange(idx, e.target.value)}
                    onKeyDown={(e) => handlePinKeyDown(idx, e)}
                    onPaste={(e) => handlePinPaste(idx, e)}
                    className={`w-full min-w-0 h-12 sm:h-14 rounded-xl border-2 text-center text-xl sm:text-2xl font-bold outline-none transition-colors ${
                      digit
                        ? 'bg-[#f0fdf4] border-[#166534] text-[#166534] focus:ring-2 focus:ring-[#166534]/30'
                        : 'bg-[#f8fafc] border-[#cbd5e1] text-[#0f172a] focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/30 focus:bg-white'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[#64748b] mt-1.5">
                {isPinComplete
                  ? '6 digit PIN terisi lengkap'
                  : `Lengkapi ${6 - pinString.length} digit PIN lagi`}
              </p>
            </div>

            {/* Modal Awal Kas */}
            <div className="mb-6">
              <label
                htmlFor="initial-cash-input"
                className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2"
              >
                MODAL AWAL KAS DI LACI (CASH DRAWER)
              </label>
              <div className="min-h-[50px] rounded-xl border border-[#cbd5e1] bg-white flex items-center overflow-hidden focus-within:border-[#166534] focus-within:ring-2 focus-within:ring-[#166534]/20">
                <span className="h-12 px-3.5 sm:px-4 bg-[#f1f5f9] border-r border-[#e2e8f0] flex items-center font-bold text-[#475569] text-[14px] shrink-0">
                  Rp
                </span>
                <input
                  id="initial-cash-input"
                  type="text"
                  inputMode="numeric"
                  value={initialCash}
                  onChange={(e) => setInitialCash(formatThousands(e.target.value))}
                  placeholder="0"
                  className="flex-1 min-w-0 px-3 sm:px-4 font-bold text-[17px] sm:text-[19px] text-[#0f172a] outline-none font-mono-num"
                />
                <span className="hidden sm:inline pr-4 font-bold text-[13px] text-[#64748b] shrink-0">
                  Uang Pecahan Kecil
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full min-h-[50px] rounded-xl bg-[#166534] hover:bg-[#15803d] active:bg-[#14532d] disabled:bg-[#94a3b8] disabled:cursor-not-allowed text-white font-bold text-[15px] sm:text-[16px] transition-colors cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#166534]/40"
            >
              Buka Kasir &amp; Mulai Shift ➔
            </button>

            {/* Compact Demo Role Switcher */}
            <div className="mt-5 pt-4 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
                Akun Demo:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {accounts
                  .filter((a) => a.active)
                  .slice(0, 4)
                  .map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => applyDemoAccount(acc)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                        staffId.startsWith(acc.staffId)
                          ? 'bg-[#166534] border-[#166534] text-white'
                          : 'bg-[#f8fafc] border-[#cbd5e1] text-[#475569] hover:border-[#166534]'
                      }`}
                    >
                      {acc.role} ({acc.pin})
                    </button>
                  ))}
              </div>
            </div>

            <p className="text-center text-[12px] text-[#64748b] mt-4 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Sesi kasir tercatat dalam log audit shift. Pastikan fisik uang laci sesuai modal
                awal.
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
