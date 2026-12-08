import { FileInterceptor } from '@nestjs/platform-express';
import { MAX_DOCUMENT_BYTES, MAX_IMAGE_BYTES } from './upload.service';

/** Accepts one in-memory file in the `file` field of a multipart request. */
export const ImageUpload = () =>
  FileInterceptor('file', {
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
  });

/** One document: a `type` text field and the `file`. */
export const DocumentUpload = () =>
  FileInterceptor('file', {
    limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1, fields: 4 },
  });

export const IMAGE_BODY = {
  schema: {
    type: 'object',
    properties: { file: { type: 'string', format: 'binary' } },
  },
} as const;
