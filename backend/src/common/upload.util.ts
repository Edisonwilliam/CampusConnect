import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { memoryStorage } from 'multer';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function createImageMulterOptions(): MulterOptions {
  return {
    storage: memoryStorage(),
    fileFilter: (_req, file, callback) => {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
        return callback(
          new BadRequestException(
            'Only JPEG, PNG, and WebP images are allowed',
          ),
          false,
        );
      }
      callback(null, true);
    },
    limits: {
      fileSize: MAX_IMAGE_BYTES,
    },
  };
}

export function assertValidImageBuffer(file: Express.Multer.File): void {
  if (!file || !file.buffer || file.buffer.length < 12) {
    throw new BadRequestException('Uploaded image file is invalid or empty');
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new BadRequestException('Image file must be 5MB or smaller');
  }

  const buf = file.buffer;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;
  const isWebp =
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';

  if (!isJpeg && !isPng && !isWebp) {
    throw new BadRequestException(
      'Invalid image content. Only JPEG, PNG, and WebP files are permitted',
    );
  }
}
