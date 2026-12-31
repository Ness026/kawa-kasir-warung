import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { detectBarcodeFormat } from '../utils/barcodeUtils';

interface BarcodeSvgProps {
  value: string;
  height?: number;
  width?: number;
  displayValue?: boolean;
  fontSize?: number;
  margin?: number;
  className?: string;
}

export function BarcodeSvg({
  value,
  height = 42,
  width = 1.6,
  displayValue = true,
  fontSize = 12,
  margin = 4,
  className = '',
}: BarcodeSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const safeValue = (value || '2000000000005').trim();

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    const format = detectBarcodeFormat(safeValue);
    try {
      JsBarcode(el, safeValue, {
        format,
        width,
        height,
        displayValue,
        fontSize,
        margin,
        font: 'JetBrains Mono, monospace',
        textMargin: 2,
        background: '#ffffff',
        lineColor: '#0f172a',
      });
    } catch {
      try {
        JsBarcode(el, safeValue, {
          format: 'CODE128',
          width,
          height,
          displayValue,
          fontSize,
          margin,
          font: 'JetBrains Mono, monospace',
          textMargin: 2,
          background: '#ffffff',
          lineColor: '#0f172a',
        });
      } catch {
        // Ignore unrenderable string
      }
    }
  }, [safeValue, height, width, displayValue, fontSize, margin]);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label={`Barcode ${safeValue}`}
      className={`max-w-full h-auto block ${className}`}
    />
  );
}

export function downloadSvgElementAsSvg(svgEl: SVGSVGElement, filename: string): void {
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgEl);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSvgElementAsPng(svgEl: SVGSVGElement, filename: string): void {
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgEl);
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const scale = 3;
    const w = (svgEl.clientWidth || 320) * scale;
    const h = (svgEl.clientHeight || 120) * scale;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
