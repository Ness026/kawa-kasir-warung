import type { Product } from '../types';

/**
 * Menghitung check digit standar GS1 EAN-13 (modulo-10) dari 12 digit awal.
 */
export function calculateEan13CheckDigit(digits12: string): string {
  const clean = digits12.replace(/\D/g, '').slice(0, 12).padStart(12, '0');
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(clean[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const mod = sum % 10;
  return String(mod === 0 ? 0 : 10 - mod);
}

/**
 * Memeriksa apakah string 13 digit merupakan EAN-13 dengan check digit valid.
 */
export function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  return calculateEan13CheckDigit(code.slice(0, 12)) === code[12];
}

/**
 * Memeriksa apakah string 8 digit merupakan EAN-8 dengan check digit valid.
 */
export function isValidEan8(code: string): boolean {
  if (!/^\d{8}$/.test(code)) return false;
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const digit = Number(code[i]);
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  const check = (10 - (sum % 10)) % 10;
  return String(check) === code[7];
}

export type BarcodeFormatType = 'EAN13' | 'EAN8' | 'CODE128';

/**
 * Menentukan format JsBarcode terbaik dengan fallback otomatis ke CODE128.
 */
export function detectBarcodeFormat(code: string): BarcodeFormatType {
  const trimmed = code.trim();
  if (isValidEan13(trimmed)) return 'EAN13';
  if (isValidEan8(trimmed)) return 'EAN8';
  return 'CODE128';
}

/**
 * Validasi umum barcode (EAN-13, EAN-8, atau CODE128 printable ASCII 3-48 karakter).
 */
export function isValidBarcode(code: string): boolean {
  const trimmed = code.trim();
  if (!trimmed) return false;
  if (/^\d{13}$/.test(trimmed)) return isValidEan13(trimmed);
  if (/^\d{8}$/.test(trimmed)) return isValidEan8(trimmed);
  return /^[\x20-\x7E]{3,48}$/.test(trimmed);
}

/**
 * Menghasilkan barcode internal toko EAN-13 unik berawalan "200" (standar GS1 internal).
 */
export function generateInternalBarcode(existingBarcodes: Iterable<string>): string {
  const used = new Set(Array.from(existingBarcodes, (b) => b.trim().toLowerCase()));
  for (let attempt = 0; attempt < 200; attempt++) {
    const rand9 = String(Math.floor(100000000 + Math.random() * 900000000));
    const base12 = `200${rand9}`;
    const full13 = `${base12}${calculateEan13CheckDigit(base12)}`;
    if (!used.has(full13.toLowerCase())) {
      return full13;
    }
  }
  const fallback12 = `200${String(Date.now()).slice(-9).padStart(9, '0')}`;
  return `${fallback12}${calculateEan13CheckDigit(fallback12)}`;
}

/**
 * Migrasi otomatis agar seluruh produk lama maupun baru memiliki barcode unik dan valid.
 */
export function ensureProductBarcodes(products: Product[]): Product[] {
  const seen = new Set<string>();
  return products.map((product) => {
    const candidate = (product.barcode || '').trim();
    const key = candidate.toLowerCase();
    if (candidate && isValidBarcode(candidate) && !seen.has(key)) {
      seen.add(key);
      return candidate === product.barcode ? product : { ...product, barcode: candidate };
    }
    const generated = generateInternalBarcode(seen);
    seen.add(generated.toLowerCase());
    return { ...product, barcode: generated };
  });
}
