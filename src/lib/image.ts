import { MAX_UPLOAD_MB, PRODUCT_IMAGE_MAX_KB } from '@/lib/constants';

const MAGIC_JPEG = [0xff, 0xd8, 0xff];
const MAGIC_PNG = [0x89, 0x50, 0x4e, 0x47];

export interface ImageValidationResult {
  ok: boolean;
  message?: string;
}

function startsWith(bytes: Uint8Array, magic: number[]): boolean {
  return magic.every((byte, index) => bytes[index] === byte);
}

/** Validasi tipe file berdasarkan isi berkas (magic bytes), bukan hanya ekstensi. */
export async function validateImageFile(file: File): Promise<ImageValidationResult> {
  if (!/\.(jpe?g|png)$/i.test(file.name)) {
    return { ok: false, message: 'Format berkas harus JPG atau PNG.' };
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return { ok: false, message: `Ukuran berkas maksimal ${MAX_UPLOAD_MB} MB.` };
  }
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isJpeg = startsWith(header, MAGIC_JPEG);
  const isPng = startsWith(header, MAGIC_PNG);
  if (!isJpeg && !isPng) {
    return { ok: false, message: 'Berkas bukan gambar JPG/PNG yang valid.' };
  }
  return { ok: true };
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gagal membaca gambar.'));
    image.src = dataUrl;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export interface CompressOptions {
  maxWidth?: number;
  maxKb?: number;
  quality?: number;
}

/**
 * Kompresi gambar di sisi klien (canvas) agar localStorage tidak cepat penuh.
 * Foto produk target <= 500 KB sesuai laporan; QRIS memakai kualitas lebih tinggi.
 */
export async function compressImage(file: File, options: CompressOptions = {}): Promise<string> {
  const { maxWidth = 1000, maxKb = PRODUCT_IMAGE_MAX_KB, quality = 0.82 } = options;
  const validation = await validateImageFile(file);
  if (!validation.ok) throw new Error(validation.message ?? 'Berkas tidak valid.');

  const original = await readAsDataUrl(file);
  const image = await loadImage(original);

  let scale = Math.min(1, maxWidth / image.width);
  let currentQuality = quality;
  let result = original;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Peramban tidak mendukung pengolahan gambar.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    result = canvas.toDataURL('image/jpeg', currentQuality);

    const sizeKb = Math.ceil((result.length * 3) / 4 / 1024);
    if (sizeKb <= maxKb) break;
    if (currentQuality > 0.45) {
      currentQuality -= 0.12;
    } else {
      scale *= 0.8;
      currentQuality = 0.7;
    }
  }

  return result;
}

export function dataUrlSizeKb(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] ?? '';
  return Math.ceil((base64.length * 3) / 4 / 1024);
}
