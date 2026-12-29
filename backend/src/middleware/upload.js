import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : fileURLToPath(new URL('../../uploads/', import.meta.url));
const extensions = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };
const storage = multer.diskStorage({ destination: uploadDir, filename: (_req, file, cb) => cb(null, crypto.randomUUID() + extensions[file.mimetype]) });
export default multer({ storage, limits: { fileSize: 5 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, cb) => {
  if (!extensions[file.mimetype] || !['.png', '.jpg', '.jpeg', '.webp'].includes(path.extname(file.originalname).toLowerCase())) return cb(Object.assign(new Error('Only PNG, JPG and WEBP images are allowed'), { status: 400 }));
  cb(null, true);
} });
