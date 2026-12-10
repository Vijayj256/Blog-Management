import multer from 'multer';
import { maxSizeMb } from './upload.js';

export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}


export function errorHandler(err, _req, res, _next) {
if (err instanceof multer.MulterError) {
const message = err.code === 'LIMIT_FILE_SIZE'
      ? `Image must be ${maxSizeMb} MB or smaller`
      : err.message;
    return res.status(400).json({ success: false, message, errors: { image: message } });
  }

if (err.field) {
  return res.status(err.status || 400).json({
      success: false,
      message: err.message,
      errors: { [err.field]: err.message },
    });
  }

console.error(err);
res.status(err.status || 500).json({ success: false, message: 'Something went wrong on the server' });
}
