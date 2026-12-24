const multer = require('multer');
const path = require('path');

const MIME_TYPES = {
  'image/jpg': 'jpg',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const fileFilter = (req, file, callback) => {
  if (MIME_TYPES[file.mimetype]) return callback(null, true);
  return callback(new Error('Unsupported image type'));
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  // Vercel rejects request bodies over 4.5 MB.
  limits: { fileSize: 4 * 1024 * 1024 },
}).single('image');

module.exports = (req, res, next) => {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ error });
    if (req.file) {
      const base = path.parse(req.file.originalname).name.replace(/[^\w-]/g, '_');
      req.file.filename = `${base}${Date.now()}.${MIME_TYPES[req.file.mimetype]}`;
    }
    return next();
  });
};
