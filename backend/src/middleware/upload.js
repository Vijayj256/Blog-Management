import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

export const UPLOAD_DIR = fileURLToPath(new URL('../../uploads', import.meta.url));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const maxSizeMb = Number(process.env.MAX_IMAGE_SIZE_MB) || 2;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED_TYPES[file.mimetype]}`;
    cb(null, name);
  },
});

function fileFilter(_req, file, cb) {
  if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
  const err = new Error('Only JPG, PNG, WEBP or GIF images are allowed');
  err.status = 400;
  err.field = 'image';
  cb(err);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSizeMb * 1024 * 1024 },
});

export const uploadImage = upload.single('image');

export async function removeImage(fileName) {
  if (!fileName) return;
  try {
    await fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(fileName)));
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Could not delete image:', err.message);
  }
}

export { maxSizeMb };
