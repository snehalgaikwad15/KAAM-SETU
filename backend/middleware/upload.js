const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const uploadBase = path.join(__dirname, '..', 'uploads');
ensureDir(uploadBase);
ensureDir(path.join(uploadBase, 'profiles'));
ensureDir(path.join(uploadBase, 'portfolio'));
ensureDir(path.join(uploadBase, 'documents'));
ensureDir(path.join(uploadBase, 'samples'));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subFolder = 'portfolio';
    if (req.uploadFolder) {
      subFolder = req.uploadFolder;
    } else if (file.fieldname === 'profilePhoto') {
      subFolder = 'profiles';
    } else if (file.fieldname === 'documentImage') {
      subFolder = 'documents';
    }
    const dest = path.join(uploadBase, subFolder);
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'application/pdf'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, WEBP, SVG, and PDF files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB limit
});

const toPublicUploadUrl = (filePath) => {
  if (!filePath) return '';
  const normalized = filePath.replace(/\\/g, '/');
  const idx = normalized.indexOf('/uploads/');
  if (idx !== -1) {
    return normalized.slice(idx);
  }
  return `/uploads/${path.basename(normalized)}`;
};

module.exports = { upload, toPublicUploadUrl, ensureDir };
