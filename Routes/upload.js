const express = require('express');
const router = express.Router();
const uploadMiddleware = require('../middleware/upload');

router.post('/resume', uploadMiddleware.single('resume'), (req, res) => {
  // Send back the Cloudinary file URL
  res.json({ fileUrl: req.file.path });
});

module.exports = router;