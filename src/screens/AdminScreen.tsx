import { useState } from 'react';
import { BarChart3, CreditCard, Store, Users } from 'lucide-react';
import { formatRp } from '../data/mockData';
import type {
  PaymentChannelConfig,
  Product,
  StaffAccount,
  StaffRole,
  StaffSession,
  StoreSettings,
  TransactionRecord,
} from '../types';

interface AdminScreenProps {
  session: StaffSession;
  products: Product[];
  transactions: TransactionRecord[];
  accounts: StaffAccount[];
  channels: PaymentChannelConfig[];
  settings: StoreSettings;
  onSaveAccounts: (next: StaffAccount[]) => void;
  onSaveChannels: (next: PaymentChannelConfig[]) => void;
  onSaveSettings: (next: StoreSettings) => void;
  onNotify: (msg: string) => void;
}

export function AdminScreen({
  session,
  products,
  transactions,
  accounts,
  channels,
  settings,
  onSaveAccounts,
  onSaveChannels,
  onSaveSettings,
  onNotify,
}: AdminScreenProps) {
  const [tab, setTab] = useState<'ringkasan' | 'pengguna' | 'pembayaran' | 'toko'>('ringkasan');

  // New/Edit User State
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('Kasir Toko');
  const [newPin, setNewPin] = useState('123456');

  // Store draft
  const [storeDraft, setStoreDraft] = useState<StoreSettings>(settings);

  const paidTx = transactions.filter((t) => t.status === 'LUNAS');
  const omzet = paidTx.reduce((s, t) => s + t.total, 0);
  const labaBersih = Math.round(omzet * 0.28);
  const stokKritis = products.filter((p) => p.stock <= p.minStock).length;

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !/^\d{6}$/.test(newPin)) return;
    const prefix =
      newRole === 'Admin'
        ? 'KW-ADM'
        : newRole === 'Supervisor'
        ? 'KW-SPV'
        : newRole === 'Staff Gudang'
        ? 'KW-GDG'
        : 'KW-KSR';
    const nextAcc: StaffAccount = {
      id: `acc-${Date.now()}`,
      staffId: `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newName.trim(),
      role: newRole,
      pin: newPin,
      active: true,
      shift: 'Shift 1 (Pagi - Siang)',
    };
    onSaveAccounts([...accounts, nextAcc]);
    setNewName('');
    setNewPin('123456');
    onNotify(`Akun ${nextAcc.name} (${nextAcc.role}) berhasil ditambahkan.`);
  };

  const handleToggleAccount = (id: string) => {
    onSaveAccounts(
      accounts.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const handleResetPin = (id: string) => {
    onSaveAccounts(
      accounts.map((a) => (a.id === id ? { ...a, pin: '123456' } : a))
    );
    onNotify('PIN akun berhasil direset ke 123456.');
  };

  const handleToggleChannel = (id: string) => {
    onSaveChannels(
      channels.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const handleUpdateChannelAccount = (id: string, accountNumber: string) => {
    onSaveChannels(
      channels.map((c) => (c.id === id ? { ...c, accountNumber } : c))
    );
  };

  const handleSaveStoreForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(storeDraft);
    onNotify('Pengaturan toko & struk berhasil disimpan.');
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a]">
            Panel Administrator KAWA
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Kontrol penuh pengguna, kanal pembayaran QRIS/Bank/E-Wallet, dan konfigurasi toko.
          </p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-[#f0fdf4] border border-[#86efac] text-[#166534] font-bold text-[13px]">
          Admin Aktif: {session.staffName}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ringkasan' as const, label: 'Ringkasan Eksekutif', icon: BarChart3 },
          { id: 'pengguna' as const, label: 'Manajemen Pengguna & Role', icon: Users },
          { id: 'pembayaran' as const, label: 'Pengaturan Pembayaran & Bank', icon: CreditCard },
          { id: 'toko' as const, label: 'Pengaturan Toko & Struk', icon: Store },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-[13px] border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#279141] border-[#279141] text-white'
                  : 'bg-white border-[#cbd5e1] text-[#334155] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Ringkasan Eksekutif */}
      {tab === 'ringkasan' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs">
            <div className="text-[13px] font-bold text-[#64748b]">Omzet Tercatat</div>
            <div className="font-mono-num text-[24px] font-bold text-[#0f172a] mt-2">
              {formatRp(omzet)}
            </div>
            <div className="text-[12px] text-[#166534] font-bold mt-1">
              {paidTx.length} Transaksi Lunas
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs">
            <div className="text-[13px] font-bold text-[#64748b]">Estimasi Laba Bersih</div>
            <div className="font-mono-num text-[24px] font-bold text-[#166534] mt-2">
              {formatRp(labaBersih)}
            </div>
            <div className="text-[12px] text-[#64748b] mt-1">Margin rata-rata ~28%</div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs">
            <div className="text-[13px] font-bold text-[#64748b]">Stok Kritis</div>
            <div className="font-mono-num text-[24px] font-bold text-[#c2410c] mt-2">
              {stokKritis} Produk
            </div>
            <div className="text-[12px] text-[#64748b] mt-1">Perlu restock / PO</div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs">
            <div className="text-[13px] font-bold text-[#64748b]">Shift Aktif</div>
            <div className="text-[18px] font-bold text-[#0f172a] mt-2 break-words">
              {session.shift}
            </div>
            <div className="text-[12px] text-[#166534] font-bold mt-1">
              {accounts.filter((a) => a.active).length} Akun Staf Aktif
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manajemen Pengguna */}
      {tab === 'pengguna' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateAccount}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-4 h-fit"
          >
            <h2 className="text-[18px] font-bold text-[#0f172a]">Tambah Akun Staf</h2>
            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Dewi Lestari"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as StaffRole)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
              >
                <option value="Kasir Toko">Kasir Toko</option>
                <option value="Staff Gudang">Staff Gudang</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Admin">Admin</option>
                <option value="Pengguna">Pengguna</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                PIN 6 Digit
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] font-mono-num font-bold text-sm outline-none focus:border-[#166534]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-sm cursor-pointer"
            >
              + Tambah Akun
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="bg-white rounded-2xl border border-[#e2e8f0] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-[15px] text-[#0f172a]">
                    {acc.name}{' '}
                    <span className="text-[12px] font-mono-num text-[#64748b]">
                      ({acc.staffId})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[12px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f0fdf4] text-[#166534] font-bold">
                      {acc.role}
                    </span>
                    <span className="font-mono-num text-[#475569]">PIN: {acc.pin}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        acc.active
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : 'bg-[#fee2e2] text-[#b91c1c]'
                      }`}
                    >
                      {acc.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleResetPin(acc.id)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-[#334155] font-bold text-[12px] cursor-pointer"
                  >
                    Reset PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAccount(acc.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl font-bold text-[12px] cursor-pointer ${
                      acc.active
                        ? 'bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c]'
                        : 'bg-[#dcfce7] border border-[#86efac] text-[#166534]'
                    }`}
                  >
                    {acc.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Pengaturan Pembayaran & Bank */}
      {tab === 'pembayaran' && (
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-4">
          <div>
            <h2 className="text-[18px] font-bold text-[#0f172a]">
              Kanal Pembayaran QRIS, Bank &amp; E-Wallet
            </h2>
            <p className="text-[13px] text-[#64748b]">
              Aktifkan metode pembayaran dan sesuaikan nomor rekening / Virtual Account toko.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {channels.map((ch) => (
              <div
                key={ch.id}
                className="rounded-xl border border-[#e2e8f0] p-4 space-y-2.5 bg-[#f8fafc]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[14px] text-[#0f172a] break-words">
                      {ch.name}
                    </div>
                    <div className="text-[11px] font-semibold text-[#64748b]">{ch.group}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={ch.enabled}
                    onClick={() => handleToggleChannel(ch.id)}
                    className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      ch.enabled ? 'bg-[#166534]' : 'bg-[#cbd5e1]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        ch.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <input
                  type="text"
                  value={ch.accountNumber}
                  onChange={(e) => handleUpdateChannelAccount(ch.id, e.target.value)}
                  aria-label={`Nomor rekening ${ch.name}`}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#cbd5e1] bg-white font-mono-num text-[13px] outline-none focus:border-[#166534]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Pengaturan Toko & Struk */}
      {tab === 'toko' && (
        <form
          onSubmit={handleSaveStoreForm}
          className="bg-white rounded-2xl border border-[#e2e8f0] p-6 max-w-[680px] space-y-4"
        >
          <h2 className="text-[18px] font-bold text-[#0f172a]">Konfigurasi Toko &amp; Struk</h2>
          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">Nama Toko</label>
            <input
              type="text"
              value={storeDraft.storeName}
              onChange={(e) => setStoreDraft({ ...storeDraft, storeName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                Nomor Telepon
              </label>
              <input
                type="text"
                value={storeDraft.phone}
                onChange={(e) => setStoreDraft({ ...storeDraft, phone: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold outline-none focus:border-[#166534]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#334155] mb-1">
                PPN Toko (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={storeDraft.taxPercent}
                onChange={(e) =>
                  setStoreDraft({ ...storeDraft, taxPercent: Number(e.target.value) || 0 })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-mono-num font-bold outline-none focus:border-[#166534]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">Alamat Toko</label>
            <input
              type="text"
              value={storeDraft.address}
              onChange={(e) => setStoreDraft({ ...storeDraft, address: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">
              Footer Struk
            </label>
            <textarea
              rows={2}
              value={storeDraft.footerText}
              onChange={(e) => setStoreDraft({ ...storeDraft, footerText: e.target.value })}
              className="w-full p-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#334155] mb-1">
              Format Kertas Default
            </label>
            <select
              value={storeDraft.paperSize}
              onChange={(e) =>
                setStoreDraft({ ...storeDraft, paperSize: e.target.value as '58mm' | '80mm' })
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm font-bold outline-none focus:border-[#166534]"
            >
              <option value="80mm">80mm (Standar Thermal)</option>
              <option value="58mm">58mm (Mini Thermal)</option>
            </select>
          </div>

          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-sm cursor-pointer"
          >
            Simpan Pengaturan Toko
          </button>
        </form>
      )}
    </div>
  );
}
