const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB raw upload guard
const TARGET_MAX_DIMENSION = 640; // Crisp for circular markers, popups, and detail cards

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export interface OptimizedImageBlob {
  blob: Blob;
  contentType: 'image/webp' | 'image/jpeg' | 'image/png';
  ext: 'webp' | 'jpg' | 'png';
}

function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Please select a valid PNG, JPG, WebP, or GIF image file.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image is too large. Please select an image smaller than 10 MB.');
  }
}

function decodeImageFromFile(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Resizes and compresses a selected image File into a compact Blob suitable for
 * crisp circular markers, popups, and location cards.
 */
export async function optimizeLocationImageToBlob(file: File): Promise<OptimizedImageBlob> {
  validateImageFile(file);
  const { img, objectUrl } = await decodeImageFromFile(file);

  try {
    const scale = Math.min(1, TARGET_MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable to optimize this image.');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const preferAlpha = file.type === 'image/png' || file.type === 'image/webp';
    const targetMime: 'image/webp' | 'image/jpeg' = preferAlpha ? 'image/webp' : 'image/jpeg';

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), targetMime, 0.85)
    );

    if (!blob) {
      throw new Error('Failed to encode optimized image.');
    }

    const actualType = blob.type === 'image/webp'
      ? 'image/webp'
      : blob.type === 'image/png'
        ? 'image/png'
        : 'image/jpeg';

    const ext: 'webp' | 'jpg' | 'png' =
      actualType === 'image/webp' ? 'webp' : actualType === 'image/png' ? 'png' : 'jpg';

    return { blob, contentType: actualType, ext };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Legacy helper retained for compatibility if a local Data URL preview is ever needed.
 */
export async function processLocationImageFile(file: File): Promise<string> {
  const { blob } = await optimizeLocationImageToBlob(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read optimized image.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });
}
