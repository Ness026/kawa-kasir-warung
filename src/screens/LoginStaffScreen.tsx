import { useState } from 'react';
import type { StaffRole, StaffSession } from '../types';

interface LoginStaffScreenProps {
  onLogin: (session: StaffSession) => void;
}

const ROLES: { id: StaffRole; label: string }[] = [
  { id: 'Kasir Toko', label: 'Kasir Toko' },
  { id: 'Staff Gudang', label: 'Staff Gudang' },
  { id: 'Supervisor', label: 'Supervisor' },
];

export function LoginStaffScreen({ onLogin }: LoginStaffScreenProps) {
  const [role, setRole] = useState<StaffRole>('Kasir Toko');
  const [shift, setShift] = useState<'Shift 1 (Pagi - Siang)' | 'Shift 2 (Siang - Malam)'>(
    'Shift 1 (Pagi - Siang)'
  );
  const [staffId, setStaffId] = useState('KW-KSR-0891 (Rizky Pratama)');
  const [pin, setPin] = useState<string[]>(['1', '2', '3', '4', '', '']);
  const [initialCash, setInitialCash] = useState('500.000');

  const handlePinChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...pin];
    next[index] = digit;
    setPin(next);
    if (digit && index < 5) {
      const nextEl = document.getElementById(`pin-box-${index + 1}`);
      nextEl?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericCash = Number(initialCash.replace(/\D/g, '')) || 500000;
    const matchName = staffId.match(/\(([^)]+)\)/);
    onLogin({
      role,
      staffId,
      staffName: matchName ? matchName[1] : 'Rizky Pratama',
      shift,
      initialCash: numericCash,
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#f8fafc] overflow-x-hidden">
      {/* Left Brand & Shift Panel */}
      <div className="w-full lg:w-[38%] lg:min-w-[380px] bg-gradient-to-br from-[#14532d] via-[#166534] to-[#15803d] text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
        {/* Decorative subtle shapes matching Figma */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-white/5" />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-[#279141] flex items-center justify-center shadow-md border border-white/15">
              <img
                src="/assets/847dbe8ab50db878.svg"
                alt="KAWA"
                className="w-10 h-10 object-contain"
              />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-none tracking-tight">KAWA</h1>
              <p className="text-[12px] font-bold text-[#86efac] tracking-wider mt-1">
                POINT OF SALE SYSTEM
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 text-[13px] font-bold text-[#e2e8f0] mb-10">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80]" />
            Outlet Pusat: POSS#01
          </div>

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-[32px] font-bold leading-tight">
              Selamat Datang,
              <br />
              Tim Kasir KAWA
            </h2>
            <p className="text-[15px] text-[#cbd5e1] mt-3 leading-relaxed max-w-sm">
              Buka shift kasir harian, verifikasi modal fisik kas, dan layani pelanggan dengan
              cepat &amp; akurat.
            </p>
          </div>

          {/* Shift Cards */}
          <div className="space-y-4">
            {[
              {
                name: 'Shift 1 (Pagi - Siang)' as const,
                hours: 'Jam Kerja: 08:00 - 16:00 WIB',
              },
              {
                name: 'Shift 2 (Siang - Malam)' as const,
                hours: 'Jam Kerja: 16:00 - 00:00 WIB',
              },
            ].map((item) => {
              const selected = shift === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setShift(item.name)}
                  className={`w-full text-left rounded-2xl p-5 border transition-all cursor-pointer ${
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
          <span className="text-[#6ee7b7] font-medium">KAWA POS Terminal v2.4.0</span>{' '}
          <span className="text-[#94a3b8]">• Secure Cash Register</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex flex-col px-12 py-8">
        {/* Top Metadata */}
        <div className="flex items-center justify-between text-[15px] font-bold mb-8">
          <span className="text-[#64748b]">Jumat, 16 Oktober 2026</span>
          <span className="text-[#166534]">Terminal ID: POS-JKT-04</span>
        </div>

        {/* Form Card */}
        <div className="flex-1 flex items-center justify-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[660px] bg-white rounded-3xl border border-[#e2e8f0] shadow-sm p-10"
          >
            <h2 className="text-[28px] font-bold text-[#0f172a]">Login Staff &amp; Kasir</h2>
            <p className="text-[15px] text-[#64748b] mt-1 mb-7">
              Pilih role, masukkan ID Staff dan PIN untuk otorisasi mesin kasir.
            </p>

            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2.5">
                PILIH ROLE / DIVISI
              </label>
              <div className="grid grid-cols-3 gap-3">
                {ROLES.map((r) => {
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`h-12 rounded-xl border px-4 flex items-center gap-2.5 font-bold text-[14px] transition-all cursor-pointer ${
                        active
                          ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                          : 'bg-[#f8fafc] border-[#e2e8f0] text-[#64748b] hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          active ? 'bg-[#166534]' : 'bg-[#94a3b8]'
                        }`}
                      />
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Staff ID */}
            <div className="mb-6">
              <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2">
                ID STAFF / SCAN KARTU KARYAWAN
              </label>
              <div className="h-14 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 flex items-center gap-3 focus-within:border-[#166534] focus-within:bg-white transition-colors">
                <span className="text-[#64748b] text-lg">👤</span>
                <input
                  type="text"
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  className="flex-1 bg-transparent font-bold text-[15px] text-[#0f172a] outline-none"
                />
                <span className="text-[#64748b] text-lg" title="Scan Kartu">
                  ⊞
                </span>
              </div>
            </div>

            {/* 6-digit PIN */}
            <div className="mb-6">
              <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2">
                PIN OTORISASI (6 DIGIT)
              </label>
              <div className="grid grid-cols-6 gap-3">
                {pin.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`pin-box-${idx}`}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handlePinChange(idx, e.target.value)}
                    className={`h-14 rounded-xl border-2 text-center text-2xl font-bold outline-none transition-all ${
                      digit
                        ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                        : 'bg-[#f8fafc] border-[#cbd5e1] focus:border-[#2563eb] focus:bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Modal Awal Kas */}
            <div className="mb-7">
              <label className="block text-[12px] font-bold text-[#334155] tracking-wider uppercase mb-2">
                MODAL AWAL KAS DI LACI (CASH DRAWER)
              </label>
              <div className="h-14 rounded-xl border border-[#cbd5e1] bg-white flex items-center overflow-hidden focus-within:border-[#166534]">
                <span className="h-full px-4 bg-[#f1f5f9] border-r border-[#e2e8f0] flex items-center font-bold text-[#475569] text-[15px]">
                  Rp
                </span>
                <input
                  type="text"
                  value={initialCash}
                  onChange={(e) => setInitialCash(e.target.value)}
                  className="flex-1 px-4 font-bold text-[19px] text-[#0f172a] outline-none"
                />
                <span className="pr-4 font-bold text-[13px] text-[#64748b]">
                  Uang Pecahan Kecil
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full h-14 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[16px] transition-colors cursor-pointer shadow-sm"
            >
              Buka Kasir &amp; Mulai Shift ➔
            </button>

            <p className="text-center text-[13px] text-[#64748b] mt-5 flex items-center justify-center gap-2">
              <span>🔒</span>
              Sesi kasir tercatat dalam log audit shift. Pastikan fisik uang laci sesuai modal awal.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
