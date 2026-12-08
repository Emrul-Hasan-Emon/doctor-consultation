import { MediaKind } from '../../../database/enums';
import { detectImage } from './image-type';

export interface MediaType {
  kind: MediaKind;
  ext: string;
  mime: string;
}

const OLE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const WEBM = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);

/**
 * Recognizes a document by its first bytes: image, PDF, Word (doc, docx) or
 * video (mp4, webm). The name and the client's content type are not trusted.
 */
export function detectMedia(data: Buffer): MediaType | null {
  const image = detectImage(data);
  if (image) return { kind: MediaKind.IMAGE, ...image };
  if (data.length < 12) return null;
  if (data.toString('ascii', 0, 5) === '%PDF-') {
    return { kind: MediaKind.PDF, ext: 'pdf', mime: 'application/pdf' };
  }
  if (data.subarray(0, 8).equals(OLE)) {
    return { kind: MediaKind.DOC, ext: 'doc', mime: 'application/msword' };
  }
  // A docx is a zip. Any zip is refused except one with a Word part inside.
  if (data[0] === 0x50 && data[1] === 0x4b && data[2] === 0x03) {
    return data.includes('word/') ? DOCX : null;
  }
  if (data.toString('ascii', 4, 8) === 'ftyp') {
    return { kind: MediaKind.VIDEO, ext: 'mp4', mime: 'video/mp4' };
  }
  if (data.subarray(0, 4).equals(WEBM)) {
    return { kind: MediaKind.VIDEO, ext: 'webm', mime: 'video/webm' };
  }
  return null;
}

const DOCX: MediaType = {
  kind: MediaKind.DOC,
  ext: 'docx',
  mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
