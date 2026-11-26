import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Loader2,
  Maximize2,
  Printer,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface DocumentViewerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  pdfBlob: Blob | null;
  filename: string;
  isLoading?: boolean;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  pdfBlob,
  filename,
  isLoading = false,
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (!open || !pdfBlob) {
      setBlobUrl(null);
      return;
    }

    const url = URL.createObjectURL(pdfBlob);
    setBlobUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [open, pdfBlob]);

  useEffect(() => {
    if (open) {
      setZoomLevel(100);
    }
  }, [open]);

  if (!open) return null;

  const handleDownload = () => {
    if (!pdfBlob) return;
    const isTemporary = !blobUrl;
    const url = blobUrl ?? URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (isTemporary) {
      URL.revokeObjectURL(url);
    }
  };

  const handlePrint = () => {
    if (!iframeRef.current || !iframeRef.current.contentWindow) {
      window.print();
      return;
    }
    try {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    } catch {
      window.open(blobUrl || '', '_blank');
    }
  };

  const zoomIn = () => setZoomLevel((prev) => Math.min(prev + 15, 160));
  const zoomOut = () => setZoomLevel((prev) => Math.max(prev - 15, 60));
  const resetZoom = () => setZoomLevel(100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 md:p-6 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="flex h-full max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1 pr-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0F6B48]">
                <Eye className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-base font-extrabold text-[#172033] sm:text-lg">
                  {title}
                </h3>
                {subtitle && (
                  <p className="truncate text-xs font-medium text-[#64748B]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrint}
              disabled={isLoading || !blobUrl}
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <Printer className="h-4 w-4 text-[#0F6B48]" />
              <span className="hidden sm:inline">Cetak Dokumen</span>
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={handleDownload}
              disabled={isLoading || !blobUrl}
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Unduh PDF</span>
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup preview"
              className="ml-1 rounded-lg p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Toolbar Controls (Zoom & Fit) */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-100/60 px-4 py-2 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Pratinjau Dokumen Resmi</span>
            <span className="hidden text-slate-400 sm:inline">• Format Standar A4 Cetak</span>
          </div>

          <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={zoomOut}
              title="Perkecil (Zoom Out)"
              aria-label="Perkecil tampilan"
              className="rounded p-1 text-slate-600 hover:bg-slate-100 transition"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-12 text-center text-xs font-bold text-slate-700">
              {zoomLevel}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              title="Perbesar (Zoom In)"
              aria-label="Perbesar tampilan"
              className="rounded p-1 text-slate-600 hover:bg-slate-100 transition"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <div className="mx-1 h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={resetZoom}
              title="Reset Ukuran (Fit Page)"
              aria-label="Reset ukuran tampilan"
              className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Fit</span>
            </button>
          </div>
        </div>

        {/* PDF Viewer Canvas / Iframe */}
        <div className="relative flex-1 overflow-auto bg-slate-300/40 p-2 sm:p-4">
          {isLoading ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-[#0F6B48]" />
              <p className="text-sm font-semibold text-slate-600">
                Membuat dokumen PDF berstandar cetak...
              </p>
            </div>
          ) : blobUrl ? (
            <div
              className="mx-auto flex h-full justify-center transition-transform duration-200 origin-top"
              style={{
                width: zoomLevel !== 100 ? `${zoomLevel}%` : '100%',
                minHeight: '100%',
              }}
            >
              <iframe
                ref={iframeRef}
                src={`${blobUrl}#toolbar=1&navpanes=0`}
                title={title}
                className="h-full min-h-[580px] w-full rounded-xl border border-slate-300 bg-white shadow-md"
              />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
              <p className="text-sm font-medium">Dokumen tidak dapat dimuat.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

