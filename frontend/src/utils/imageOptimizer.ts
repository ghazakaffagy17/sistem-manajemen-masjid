const MAX_DIMENSION_PX = 1920;
const SKIP_OPTIMIZE_MAX_BYTES = Math.round(1.2 * 1024 * 1024);
const TARGET_MAX_BYTES = Math.round(9.5 * 1024 * 1024);

export interface OptimizedImageResult {
  dataUrl: string;
  originalBytes: number;
  optimizedBytes: number;
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const marker = ';base64,';
  const idx = dataUrl.indexOf(marker);
  if (idx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(idx + marker.length).replace(/\s+/g, '');
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function loadImageDimensions(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal memuat dimensi gambar.'));
    };
    img.src = objectUrl;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  sourceMime: string,
  quality: number,
  drawSource?: HTMLImageElement,
): string {
  const normalized = sourceMime.toLowerCase();
  if (normalized === 'image/webp' || normalized === 'image/png') {
    const webpUrl = canvas.toDataURL('image/webp', quality);
    if (webpUrl.startsWith('data:image/webp')) {
      return webpUrl;
    }
    const pngUrl = canvas.toDataURL('image/png');
    if (estimateDataUrlBytes(pngUrl) <= 4 * 1024 * 1024 || !drawSource) {
      return pngUrl;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(drawSource, 0, 0, canvas.width, canvas.height);
    }
  }
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Mengoptimalkan ukuran foto secara otomatis tanpa mengorbankan ketajaman visual.
 * Foto di bawah 1,2 MB dengan dimensi <= 1920px dipertahankan asli.
 */
export async function optimizeArticleImage(file: File): Promise<OptimizedImageResult> {
  const rawDataUrl = await readFileAsDataUrl(file);
  const rawBytes = estimateDataUrlBytes(rawDataUrl) || file.size;

  if (typeof Image === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageDimensions(file);
  } catch {
    return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
  }

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  if (!naturalWidth || !naturalHeight) {
    return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
  }

  const maxSide = Math.max(naturalWidth, naturalHeight);
  if (file.size <= SKIP_OPTIMIZE_MAX_BYTES && maxSide <= MAX_DIMENSION_PX) {
    return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
  }

  const scale = maxSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / maxSide : 1;
  const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const sourceMime = file.type || 'image/jpeg';
  const baseQuality = sourceMime.toLowerCase() === 'image/png' || sourceMime.toLowerCase() === 'image/webp' ? 0.9 : 0.88;
  let candidateUrl = encodeCanvas(canvas, sourceMime, baseQuality, img);
  let candidateBytes = estimateDataUrlBytes(candidateUrl);

  if (candidateBytes > TARGET_MAX_BYTES) {
    candidateUrl = encodeCanvas(canvas, sourceMime, 0.78, img);
    candidateBytes = estimateDataUrlBytes(candidateUrl);
  }

  if (candidateBytes > 0 && (candidateBytes < rawBytes || maxSide > MAX_DIMENSION_PX)) {
    return {
      dataUrl: candidateUrl,
      originalBytes: file.size,
      optimizedBytes: candidateBytes,
    };
  }

  return { dataUrl: rawDataUrl, originalBytes: file.size, optimizedBytes: rawBytes };
}

