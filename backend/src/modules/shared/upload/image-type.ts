export interface ImageType {
  ext: 'jpg' | 'png' | 'webp';
  mime: string;
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Recognizes an image by its first bytes. The file name and the client's
 * content type are not trusted. SVG is refused: it can carry scripts.
 */
export function detectImage(data: Buffer): ImageType | null {
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (data.subarray(0, 8).equals(PNG)) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    data.toString('ascii', 0, 4) === 'RIFF' &&
    data.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}
