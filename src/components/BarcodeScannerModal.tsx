import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { formatRp } from '../data/mockData';
import type { Product, StaffRole } from '../types';

export type ScanFeedbackState =
  | { status: 'found'; product: Product; qtyInCart: number; at: number }
  | { status: 'not_found'; code: string; at: number }
  | null;

interface BarcodeScannerModalProps {
  isOpen: boolean;
  products: Product[];
  initialMode?: 'continuous' | 'single';
  role?: StaffRole;
  cartItemCount?: number;
  cartTotal?: number;
  lastScanFeedback?: ScanFeedbackState;
  onClose: () => void;
  onDetected: (code: string) => void;
  onFinishAndPay?: () => void;
  onRegisterUnknownBarcode?: (code: string) => void;
  title?: string;
}

export function BarcodeScannerModal({
  isOpen,
  products,
  initialMode = 'continuous',
  role = 'Kasir Toko',
  cartItemCount = 0,
  cartTotal = 0,
  lastScanFeedback = null,
  onClose,
  onDetected,
  onFinishAndPay,
  onRegisterUnknownBarcode,
  title = 'Scan Barcode / QR Produk',
}: BarcodeScannerModalProps) {
  const [scanMode, setScanMode] = useState<'continuous' | 'single'>(initialMode);
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [flashSuccess, setFlashSuccess] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const scanModeRef = useRef(scanMode);
  const onDetectedRef = useRef(onDetected);
  const onCloseRef = useRef(onClose);
  const containerId = 'kawa-barcode-reader';

  useEffect(() => {
    scanModeRef.current = scanMode;
  }, [scanMode]);

  useEffect(() => {
    onDetectedRef.current = onDetected;
    onCloseRef.current = onClose;
  }, [onDetected, onClose]);

  useEffect(() => {
    if (isOpen) {
      setScanMode(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (lastScanFeedback?.status === 'found') {
      setFlashSuccess(true);
      const t = window.setTimeout(() => setFlashSuccess(false), 450);
      return () => window.clearTimeout(t);
    }
  }, [lastScanFeedback]);

  const stopCamera = async () => {
    const instance = scannerRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  const triggerDetected = (code: string) => {
    onDetectedRef.current(code);
    if (scanModeRef.current === 'single') {
      onCloseRef.current();
    }
  };

  const startCamera = async (mode: 'environment' | 'user') => {
    await stopCamera();
    setCameraError(null);

    try {
      const html5Qr = new Html5Qrcode(containerId);
      scannerRef.current = html5Qr;

      await html5Qr.start(
        { facingMode: mode },
        {
          fps: 10,
          qrbox: { width: 240, height: 140 },
          aspectRatio: 1.6,
        },
        (decodedText) => {
          const now = Date.now();
          if (
            lastScanRef.current.code === decodedText &&
            now - lastScanRef.current.time < 1400
          ) {
            return;
          }
          lastScanRef.current = { code: decodedText, time: now };
          triggerDetected(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );

      setCameraActive(true);

      try {
        const videoEl = document.querySelector(`#${containerId} video`) as HTMLVideoElement | null;
        const stream = videoEl?.srcObject as MediaStream | null;
        const track = stream?.getVideoTracks?.()[0];
        const caps = track?.getCapabilities?.() as { torch?: boolean } | undefined;
        if (caps?.torch) {
          setTorchSupported(true);
        }
      } catch {
        // Torch not supported
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Kamera tidak tersedia atau izin ditolak.';
      setCameraError(
        `Kamera tidak dapat diakses (${msg}). Anda tetap dapat mengetik/scan dengan USB scanner atau gunakan tombol uji cepat di bawah.`
      );
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        startCamera(facingMode);
      }, 150);
      return () => {
        window.clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleToggleTorch = async () => {
    try {
      const videoEl = document.querySelector(`#${containerId} video`) as HTMLVideoElement | null;
      const stream = videoEl?.srcObject as MediaStream | null;
      const track = stream?.getVideoTracks?.()[0];
      if (track) {
        const nextTorch = !torchOn;
        await track.applyConstraints({
          advanced: [{ torch: nextTorch } as MediaTrackConstraintSet],
        });
        setTorchOn(nextTorch);
      }
    } catch {
      setTorchSupported(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    triggerDetected(manualCode.trim());
    setManualCode('');
  };

  const canRegisterProduct =
    role === 'Admin' || role === 'Supervisor' || role === 'Staff Gudang';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[700px] max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#166534] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-[18px] sm:text-[20px] font-bold leading-tight">{title}</h2>
            <p className="text-[12px] text-[#bbf7d0] mt-0.5">
              {scanMode === 'continuous'
                ? 'Mode Beruntun: kamera tetap aktif untuk scan beberapa barang berturut-turut.'
                : 'Mode Tunggal: modal otomatis tertutup setelah 1 barcode terbaca.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemindai"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-base cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Camera Viewfinder */}
          <div
            className={`relative rounded-2xl overflow-hidden bg-[#0f172a] border-4 transition-colors min-h-[200px] flex flex-col items-center justify-center ${
              flashSuccess ? 'border-[#4ade80] ring-4 ring-[#4ade80]/50' : 'border-[#166534]'
            }`}
          >
            <div id={containerId} className="w-full" />

            {cameraActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[240px] h-[140px] border-2 border-[#4ade80] rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.35)] relative">
                  <div className="absolute inset-x-2 top-1/2 h-0.5 bg-[#4ade80] animate-pulse" />
                </div>
              </div>
            )}

            {cameraError && (
              <div className="p-5 text-center text-white space-y-3">
                <div className="text-3xl">📷</div>
                <p className="text-[13px] text-[#e2e8f0] leading-relaxed max-w-md">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#279141] hover:bg-[#15803d] text-white font-bold text-sm cursor-pointer"
                >
                  Coba Akses Kamera Lagi
                </button>
              </div>
            )}
          </div>

          {/* Camera & Mode Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setScanMode((m) => (m === 'continuous' ? 'single' : 'continuous'))
              }
              className={`min-h-[44px] px-3.5 rounded-xl border font-bold text-[12px] sm:text-[13px] cursor-pointer ${
                scanMode === 'continuous'
                  ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                  : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
              }`}
            >
              {scanMode === 'continuous'
                ? '⚡ Mode: Scan Beruntun'
                : '🎯 Mode: Scan Tunggal'}
            </button>

            <button
              type="button"
              onClick={() =>
                setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
              }
              className="min-h-[44px] px-3.5 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[12px] sm:text-[13px] cursor-pointer"
            >
              🔄 Kamera: {facingMode === 'environment' ? 'Belakang' : 'Depan'}
            </button>

            {torchSupported && (
              <button
                type="button"
                onClick={handleToggleTorch}
                className={`min-h-[44px] px-3.5 rounded-xl border font-bold text-[12px] sm:text-[13px] cursor-pointer ${
                  torchOn
                    ? 'bg-[#fef9c3] border-[#eab308] text-[#854d0e]'
                    : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
                }`}
              >
                🔦 Senter: {torchOn ? 'Nyala' : 'Mati'}
              </button>
            )}
          </div>

          {/* Manual Input */}
          <form onSubmit={handleManualSubmit} className="space-y-1.5">
            <label
              htmlFor="manual-barcode-input"
              className="block text-[12px] font-bold text-[#334155] uppercase tracking-wider"
            >
              Input Manual Kode Barcode / SKU
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="manual-barcode-input"
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Ketik EAN-13 atau SKU (mis. 8991002101011)"
                className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] font-mono-num text-[14px] outline-none focus:border-[#166534] focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white font-bold text-[14px] cursor-pointer shrink-0"
              >
                Proses Kode
              </button>
            </div>
          </form>

          {/* Quick Test EAN-13 Buttons */}
          <div>
            <div className="text-[12px] font-bold text-[#334155] uppercase tracking-wider mb-2">
              Uji Cepat Produk (Simulasi Scan Beruntun)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {products.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => triggerDetected(p.barcode)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#f0fdf4] hover:border-[#166534] text-left transition-colors cursor-pointer"
                >
                  <div className="font-bold text-[13px] text-[#0f172a] break-words">
                    {p.name}
                  </div>
                  <div className="font-mono-num text-[11px] text-[#166534] font-semibold">
                    {p.barcode} • {formatRp(p.price)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Continuous Scan Summary Bar */}
        {scanMode === 'continuous' && (
          <div className="border-t border-[#e2e8f0] bg-[#f8fafc] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="min-w-0 flex-1">
              {lastScanFeedback?.status === 'found' ? (
                <div className="text-[13px]">
                  <span className="font-bold text-[#166534]">
                    ✓ {lastScanFeedback.product.name}
                  </span>{' '}
                  <span className="font-mono-num text-[#475569]">
                    ({formatRp(lastScanFeedback.product.price)} • Qty di Cart:{' '}
                    {lastScanFeedback.qtyInCart})
                  </span>
                </div>
              ) : lastScanFeedback?.status === 'not_found' ? (
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="font-bold text-[#b91c1c]">
                    ⚠️ Kode &quot;{lastScanFeedback.code}&quot; belum terdaftar.
                  </span>
                  {canRegisterProduct && onRegisterUnknownBarcode && (
                    <button
                      type="button"
                      onClick={() => onRegisterUnknownBarcode(lastScanFeedback.code)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#166534] text-white font-bold text-[12px] cursor-pointer"
                    >
                      + Daftarkan Barang Ini?
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-[12px] font-semibold text-[#64748b]">
                  Siap memindai barang berikutnya (jeda anti-double-scan 1,4 detik).
                </div>
              )}

              <div className="text-[12px] font-bold text-[#0f172a] mt-0.5 font-mono-num">
                Keranjang: {cartItemCount} Item • Total: {formatRp(cartTotal)}
              </div>
            </div>

            {onFinishAndPay && (
              <button
                type="button"
                disabled={cartItemCount === 0}
                onClick={() => {
                  onClose();
                  onFinishAndPay();
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[#166534] hover:bg-[#15803d] disabled:bg-[#94a3b8] text-white font-bold text-[13px] cursor-pointer shrink-0"
              >
                Selesai &amp; Bayar (F4) →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
