const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const crypto = require('crypto');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,

  params: {
    folder: 'MEWA-Items',

    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],

    public_id: (req, file) => {
      return crypto.randomUUID();
    }
  }
});

const upload = multer({
  storage: storage,

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      return cb(null, true);
    }

    cb(new Error('Only JPG, PNG, and WEBP images are allowed.'));
  },

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

module.exports = upload;