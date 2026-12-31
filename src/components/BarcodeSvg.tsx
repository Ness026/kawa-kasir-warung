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
  height = 44,
  width = 2,
  displayValue = true,
  fontSize = 12,
  margin = 12,
  className = '',
}: BarcodeSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const safeValue = (value || '2000000000005').trim();
  const barWidth = Math.max(2, width);
  const quietMargin = Math.max(12, margin);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    const format = detectBarcodeFormat(safeValue);
    const options = {
      width: barWidth,
      height,
      displayValue,
      fontSize,
      margin: quietMargin,
      font: 'JetBrains Mono, monospace',
      textMargin: 2,
      background: '#FFFFFF',
      lineColor: '#000000',
    };

    try {
      JsBarcode(el, safeValue, {
        ...options,
        format,
      });
    } catch {
      try {
        JsBarcode(el, safeValue, {
          ...options,
          format: 'CODE128',
        });
      } catch {
        // Ignore unrenderable string
      }
    }
  }, [safeValue, height, barWidth, displayValue, fontSize, quietMargin]);

  return (
    <div className={`w-full flex justify-center bg-white ${className}`}>
      <svg
        ref={svgRef}
        role="img"
        aria-label={`Barcode ${safeValue}`}
        className="max-w-full h-auto block"
      />
    </div>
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
