import { useState } from 'react';
import type { StoreSettings } from '../types';

interface PengaturanScreenProps {
  settings: StoreSettings;
  onSaveSettings: (next: StoreSettings) => void;
  onOpenPwaInstall: () => void;
  onLogout: () => void;
}

export function PengaturanScreen({
  settings,
  onSaveSettings,
  onOpenPwaInstall,
  onLogout,
}: PengaturanScreenProps) {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    showToast('Perubahan profil toko berhasil disimpan.');
  };

  const togglePayment = (key: keyof StoreSettings['paymentMethods']) => {
    const next: StoreSettings = {
      ...draft,
      paymentMethods: {
        ...draft.paymentMethods,
        [key]: !draft.paymentMethods[key],
      },
    };
    setDraft(next);
    onSaveSettings(next);
  };

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="mb-5 sm:mb-6">
          <h1 className="text-[26px] sm:text-[36px] font-bold text-[#0f172a] leading-tight">
            Pengaturan
          </h1>
          <p className="text-[14px] sm:text-[16px] text-[#64748b] mt-1">
            Kelola profil Toko, Printer dan Metode Pembayaran anda.
          </p>
        </div>

        {toast && (
          <div className="mb-5 bg-[#166534] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm">
            {toast}
          </div>
        )}

        {/* 3-Column Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Profil Toko */}
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm flex flex-col justify-between"
          >
            <div>
              <h2 className="text-[20px] font-bold text-[#0f172a] text-center mb-6">
                Profil Toko
              </h2>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-[#279141] flex items-center justify-center shrink-0">
                  <img
                    src="/assets/847dbe8ab50db878.svg"
                    alt="Store"
                    className="w-11 h-11 object-contain"
                  />
                </div>
                <div>
                  <div className="font-bold text-[16px] text-[#0f172a]">
                    {draft.storeName}
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast('Pilih file foto profil toko.')}
                    className="text-[14px] font-bold text-[#279141] hover:underline mt-0.5 cursor-pointer"
                  >
                    Ubah Foto
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[14px] font-bold text-[#334155] mb-1.5">
                    Nama Toko :
                  </label>
                  <input
                    type="text"
                    value={draft.storeName}
                    onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-semibold outline-none focus:border-[#279141] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#334155] mb-1.5">
                    Nomor Telepon :
                  </label>
                  <input
                    type="text"
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-semibold outline-none focus:border-[#279141] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#334155] mb-1.5">
                    Alamat Toko :
                  </label>
                  <textarea
                    rows={3}
                    value={draft.address}
                    onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                    className="w-full p-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-semibold outline-none focus:border-[#279141] focus:bg-white resize-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full h-12 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[15px] transition-colors cursor-pointer"
            >
              Simpan Perubahan
            </button>
          </form>

          {/* Card 2: Pengaturan Printer */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-[20px] font-bold text-[#0f172a] text-center mb-6">
                Pengaturan Printer
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-[14px] font-bold text-[#334155] mb-2">
                    Pilih Printer
                  </label>
                  <select
                    value={draft.printerName}
                    onChange={(e) => {
                      const next = { ...draft, printerName: e.target.value };
                      setDraft(next);
                      onSaveSettings(next);
                    }}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-semibold text-[#0f172a] outline-none focus:border-[#279141] cursor-pointer"
                  >
                    <option value="Epson TM-T82X (Thermal POS)">
                      Epson TM-T82X (Thermal POS)
                    </option>
                    <option value="Xprinter XP-58IIH (Bluetooth)">
                      Xprinter XP-58IIH (Bluetooth)
                    </option>
                    <option value="Star TSP143III (LAN)">Star TSP143III (LAN)</option>
                  </select>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] px-4 py-3.5 flex items-center justify-between">
                  <span className="font-bold text-[14px] text-[#334155]">
                    Cetak Struk Otomatis
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...draft, autoPrint: !draft.autoPrint };
                      setDraft(next);
                      onSaveSettings(next);
                    }}
                    className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                      draft.autoPrint ? 'bg-[#279141]' : 'bg-[#cbd5e1]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        draft.autoPrint ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    showToast(`Test Print berhasil dikirim ke ${draft.printerName}`)
                  }
                  className="w-full min-h-[46px] rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[15px] transition-colors cursor-pointer"
                >
                  Test Printer
                </button>

                <button
                  type="button"
                  onClick={onOpenPwaInstall}
                  className="w-full min-h-[46px] rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[14px] transition-colors cursor-pointer"
                >
                  📲 Pasang Aplikasi / Buat Shortcut
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Metode Pembayaran */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm">
            <h2 className="text-[20px] font-bold text-[#0f172a] text-center mb-6">
              Metode Pembayaran
            </h2>

            <div className="space-y-4">
              {[
                { key: 'tunai' as const, label: 'Tunai' },
                { key: 'qris' as const, label: 'QRIS' },
                { key: 'bank' as const, label: 'Transfer Bank' },
                { key: 'ewallet' as const, label: 'E-Wallet' },
              ].map((m) => {
                const enabled = draft.paymentMethods[m.key];
                return (
                  <div
                    key={m.key}
                    className="rounded-xl border border-[#e2e8f0] px-4 py-4 flex items-center justify-between"
                  >
                    <span className="font-bold text-[16px] text-[#0f172a]">{m.label}</span>
                    <button
                      type="button"
                      onClick={() => togglePayment(m.key)}
                      className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                        enabled ? 'bg-[#279141]' : 'bg-[#cbd5e1]'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Log Out Button */}
      <div className="mt-8">
        <button
          type="button"
          onClick={onLogout}
          className="px-8 h-12 rounded-xl bg-[#fee2e2] hover:bg-[#fecaca] border border-[#fca5a5] text-[#b91c1c] font-bold text-[16px] transition-colors cursor-pointer"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
