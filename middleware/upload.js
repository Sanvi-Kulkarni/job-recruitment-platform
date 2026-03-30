const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const sanitize = require('sanitize-filename');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure storage with filename sanitization
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'job_app_uploads',     // Cloudinary folder name
    allowed_formats: ['jpg', 'png', 'pdf'], // restrict types
    public_id: (req, file) => {
      const timestamp = Date.now();
      let originalName = sanitize(file.originalname.replace(/\s+/g, '_')); // sanitize and replace spaces with underscores
      const ext = path.extname(originalName);
      const nameWithoutExt = path.basename(originalName, ext);
      return `${timestamp}-${nameWithoutExt}${ext}`;
    },
  },
});

// Initialize multer with Cloudinary storage
const upload = multer({ storage });

module.exports = upload;