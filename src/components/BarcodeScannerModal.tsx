import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Flashlight,
  ImagePlus,
  RefreshCw,
  ScanBarcode,
  Zap,
} from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { formatRp } from '../data/mockData';
import type { Product, StaffRole } from '../types';

export type ScanFeedbackState =
  | { status: 'found'; product: Product; qtyInCart: number; rawCode?: string; at: number }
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

const SUPPORTED_FORMATS: Html5QrcodeSupportedFormats[] = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.QR_CODE,
];

function normalizeBarcode(raw: string): string {
  return raw.replace(/[\s\r\n]+/g, '').trim();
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
  const [cameraStatus, setCameraStatus] = useState<string>('Menyiapkan kamera...');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [flashSuccess, setFlashSuccess] = useState(false);
  const [lastRawCode, setLastRawCode] = useState<string | null>(null);
  const [fileScanError, setFileScanError] = useState<string | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isStartingRef = useRef(false);
  const isMountedRef = useRef(false);
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const scanModeRef = useRef(scanMode);
  const productsRef = useRef(products);
  const onDetectedRef = useRef(onDetected);
  const onCloseRef = useRef(onClose);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const containerId = 'kawa-barcode-reader';
  const fileContainerId = 'kawa-barcode-file-reader';

  useEffect(() => {
    scanModeRef.current = scanMode;
  }, [scanMode]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    onDetectedRef.current = onDetected;
    onCloseRef.current = onClose;
  }, [onDetected, onClose]);

  useEffect(() => {
    if (isOpen) {
      setScanMode(initialMode);
      setLastRawCode(null);
      setFileScanError(null);
      lastScanRef.current = { code: '', time: 0 };
    } else {
      lastScanRef.current = { code: '', time: 0 };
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
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {
        // Ignore stop error if scanner never finished starting
      }
      try {
        instance.clear();
      } catch {
        // Ignore clear errors
      }
    }
    if (isMountedRef.current) {
      setCameraActive(false);
      setTorchOn(false);
      setTorchSupported(false);
    }
  };

  const triggerDetected = (rawCode: string) => {
    const cleaned = normalizeBarcode(rawCode);
    if (!cleaned) return;
    setLastRawCode(cleaned);
    setFileScanError(null);
    onDetectedRef.current(cleaned);
    if (scanModeRef.current === 'single') {
      onCloseRef.current();
    }
  };

  const startCamera = async (mode: 'environment' | 'user') => {
    if (isStartingRef.current) return;
    isStartingRef.current = true;
    await stopCamera();

    if (!isMountedRef.current) {
      isStartingRef.current = false;
      return;
    }

    setCameraError(null);
    setCameraStatus('Meminta izin kamera...');

    try {
      const useNativeDetector =
        typeof window !== 'undefined' && 'BarcodeDetector' in window;

      const html5Qr = new Html5Qrcode(containerId, {
        verbose: false,
        formatsToSupport: SUPPORTED_FORMATS,
        useBarCodeDetectorIfSupported: useNativeDetector,
      });
      scannerRef.current = html5Qr;

      await html5Qr.start(
        { facingMode: mode },
        {
          fps: 15,
          disableFlip: false,
          qrbox: (w: number, h: number) => ({
            width: Math.min(Math.floor(w * 0.88), 420),
            height: Math.min(Math.floor(h * 0.45), 180),
          }),
          aspectRatio: 1.6,
          videoConstraints: {
            facingMode: mode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        },
        (decodedText) => {
          const cleaned = normalizeBarcode(decodedText);
          if (!cleaned) return;
          const now = Date.now();
          if (
            lastScanRef.current.code === cleaned &&
            now - lastScanRef.current.time < 1400
          ) {
            return;
          }
          lastScanRef.current = { code: cleaned, time: now };
          triggerDetected(cleaned);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );

      if (!isMountedRef.current) {
        await stopCamera();
        return;
      }

      setCameraActive(true);
      setCameraStatus(
        useNativeDetector
          ? 'Kamera aktif (BarcodeDetector HD)'
          : 'Kamera aktif (ZXing Decoder HD)'
      );

      // Apply continuous autofocus & detect torch capability safely
      try {
        const videoEl = document.querySelector(`#${containerId} video`) as HTMLVideoElement | null;
        const stream = videoEl?.srcObject as MediaStream | null;
        const track = stream?.getVideoTracks?.()[0];
        if (track && typeof track.getCapabilities === 'function') {
          const caps = track.getCapabilities() as MediaTrackCapabilities & {
            torch?: boolean;
            focusMode?: string[];
          };
          if (caps.torch) {
            setTorchSupported(true);
          }
          if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
            await track.applyConstraints({
              advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
            });
          }
        }
      } catch {
        // Ignore unsupported camera constraints
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || 'Izin kamera ditolak');
      if (isMountedRef.current) {
        setCameraError(
          `Kamera tidak dapat diakses (${msg}). Gunakan tombol "Pilih Foto Barcode", scanner USB, atau input manual di bawah.`
        );
        setCameraStatus(`Kamera gagal: ${msg}`);
        setCameraActive(false);
      }
    } finally {
      isStartingRef.current = false;
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    if (isOpen) {
      const timer = window.setTimeout(() => {
        if (isMountedRef.current) {
          startCamera(facingMode);
        }
      }, 150);
      return () => {
        isMountedRef.current = false;
        window.clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
    }
    return () => {
      isMountedRef.current = false;
    };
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFileScanError(null);
    try {
      const fileScanner = new Html5Qrcode(fileContainerId, {
        verbose: false,
        formatsToSupport: SUPPORTED_FORMATS,
        useBarCodeDetectorIfSupported:
          typeof window !== 'undefined' && 'BarcodeDetector' in window,
      });
      const decoded = await fileScanner.scanFile(file, false);
      try {
        fileScanner.clear();
      } catch {
        // Ignore clear error
      }
      triggerDetected(decoded);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Barcode tidak terbaca pada gambar.';
      setFileScanError(`Gagal membaca foto barcode (${msg}). Pastikan foto fokus dan terang.`);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    triggerDetected(manualCode);
    setManualCode('');
  };

  const canRegisterProduct =
    role === 'Admin' || role === 'Supervisor' || role === 'Staff Gudang';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-[#e2e8f0] shadow-2xl w-full max-w-[720px] max-h-[94vh] flex flex-col overflow-hidden">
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

        {/* Hidden element for scanFile fallback */}
        <div id={fileContainerId} className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Pilih foto barcode"
        />

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1">
          {/* Live Status & Feedback Panel (always visible above overlay) */}
          <div className="relative z-20 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-bold text-[#334155] inline-flex items-center gap-1.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    cameraActive
                      ? 'bg-[#22c55e]'
                      : cameraError
                      ? 'bg-[#dc2626]'
                      : 'bg-[#f59e0b]'
                  }`}
                />
                <span>{cameraStatus}</span>
              </span>
              <span className="text-[#64748b] font-semibold">
                Format: EAN-13 / EAN-8 / UPC / CODE-128 / QR
              </span>
            </div>

            {lastRawCode && (
              <div className="pt-1.5 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <div>
                  <span className="text-[#64748b] font-semibold">Terakhir terbaca: </span>
                  <span className="font-mono-num font-bold text-[#0f172a]">{lastRawCode}</span>
                  {lastScanFeedback?.status === 'found' && (
                    <span className="ml-2 font-bold text-[#166534]">
                      → Cocok: {lastScanFeedback.product.name}
                    </span>
                  )}
                  {lastScanFeedback?.status === 'not_found' && (
                    <span className="ml-2 font-bold text-[#b91c1c]">→ Belum terdaftar</span>
                  )}
                </div>

                {lastScanFeedback?.status === 'not_found' &&
                  canRegisterProduct &&
                  onRegisterUnknownBarcode && (
                    <button
                      type="button"
                      onClick={() => onRegisterUnknownBarcode(lastScanFeedback.code)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#279141] hover:bg-[#166534] text-white font-bold text-[12px] cursor-pointer"
                    >
                      + Daftarkan Barang Ini
                    </button>
                  )}
              </div>
            )}

            {fileScanError && (
              <div className="pt-1.5 border-t border-[#fecaca] text-[12px] font-bold text-[#b91c1c]">
                {fileScanError}
              </div>
            )}
          </div>

          {/* Camera Viewfinder */}
          <div
            className={`relative rounded-2xl overflow-hidden bg-[#0f172a] border-4 transition-colors min-h-[210px] flex flex-col items-center justify-center ${
              flashSuccess ? 'border-[#4ade80] ring-4 ring-[#4ade80]/50' : 'border-[#166534]'
            }`}
          >
            <div id={containerId} className="w-full" />

            {cameraActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[82%] max-w-[360px] h-[135px] border-2 border-[#4ade80] rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.32)] relative">
                  <div className="absolute inset-x-3 top-1/2 h-0.5 bg-[#4ade80] animate-pulse" />
                </div>
              </div>
            )}

            {cameraError && (
              <div className="p-5 text-center text-white space-y-3">
                <Camera className="w-8 h-8 mx-auto text-[#86efac]" />
                <p className="text-[13px] text-[#e2e8f0] leading-relaxed max-w-md">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-sm cursor-pointer"
                >
                  Coba Akses Kamera Lagi
                </button>
              </div>
            )}
          </div>

          {/* Camera, File & Mode Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setScanMode((m) => (m === 'continuous' ? 'single' : 'continuous'))
              }
              className={`min-h-[44px] px-3.5 rounded-xl border font-bold text-[12px] sm:text-[13px] inline-flex items-center gap-1.5 cursor-pointer ${
                scanMode === 'continuous'
                  ? 'bg-[#f0fdf4] border-[#166534] text-[#166534]'
                  : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
              }`}
            >
              {scanMode === 'continuous' ? (
                <Zap className="w-4 h-4 shrink-0" />
              ) : (
                <ScanBarcode className="w-4 h-4 shrink-0" />
              )}
              <span>
                {scanMode === 'continuous' ? 'Mode: Scan Beruntun' : 'Mode: Scan Tunggal'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#86efac] text-[#166534] font-bold text-[12px] sm:text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span>Pilih Foto Barcode</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
              }
              className="min-h-[44px] px-3.5 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-[#cbd5e1] text-[#334155] font-bold text-[12px] sm:text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>Kamera: {facingMode === 'environment' ? 'Belakang' : 'Depan'}</span>
            </button>

            {torchSupported && (
              <button
                type="button"
                onClick={handleToggleTorch}
                className={`min-h-[44px] px-3.5 rounded-xl border font-bold text-[12px] sm:text-[13px] inline-flex items-center gap-1.5 cursor-pointer ${
                  torchOn
                    ? 'bg-[#fef9c3] border-[#eab308] text-[#854d0e]'
                    : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
                }`}
              >
                <Flashlight className="w-4 h-4 shrink-0" />
                <span>Senter: {torchOn ? 'Nyala' : 'Mati'}</span>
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
                placeholder="Ketik EAN-13, UPC-A, atau SKU (mis. 8991002101011)"
                className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] font-mono-num text-[14px] outline-none focus:border-[#166534] focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-[14px] cursor-pointer shrink-0"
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
                    {lastScanFeedback.product.name}
                  </span>{' '}
                  <span className="font-mono-num text-[#475569]">
                    ({formatRp(lastScanFeedback.product.price)} • Qty di Cart:{' '}
                    {lastScanFeedback.qtyInCart})
                  </span>
                </div>
              ) : lastScanFeedback?.status === 'not_found' ? (
                <div className="text-[12px] font-bold text-[#b91c1c]">
                  Kode &quot;{lastScanFeedback.code}&quot; belum terdaftar.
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
                className="min-h-[44px] px-4 rounded-xl bg-[#279141] hover:bg-[#166534] disabled:bg-[#94a3b8] text-white font-bold text-[13px] cursor-pointer shrink-0"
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
