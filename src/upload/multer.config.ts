import { BadRequestException, Logger } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join, basename } from 'path';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';

export const multerStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    cb(null, `${randomUUID()}${extname(file.originalname)}`);
  },
});

export const imageFileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  if (!file.mimetype.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
    return cb(new BadRequestException('Only image files are allowed'), false);
  }
  cb(null, true);
};

export const fileUrl = (file: Express.Multer.File) =>
  `${process.env.BASE_URL ?? ''}/uploads/${file.filename}`;

const uploadsLogger = new Logger('Uploads');

export async function removeUploadedFile(url?: string | null): Promise<void> {
  if (!url) return;
  const marker = '/uploads/';
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const filename = basename(url.slice(idx + marker.length));
  if (!filename) return;
  const filePath = join(process.cwd(), 'uploads', filename);
  try {
    await unlink(filePath);
  } catch (e: any) {
    if (e?.code !== 'ENOENT') uploadsLogger.warn(`Failed to delete ${filePath}: ${e?.message}`);
  }
}

export async function removeUploadedFiles(urls: Array<string | null | undefined>): Promise<void> {
  await Promise.all(urls.map((u) => removeUploadedFile(u)));
}

export const multerOptions = {
  storage: multerStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
};
