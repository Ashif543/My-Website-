const express = require('express');
const multer = require('multer');
const path = require('path');
const { handleFitCheck } = require('../controllers/fitCheckController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Temporary storage directory
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to only allow image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Accept file
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

// Initialize multer with configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 1 // Maximum 1 file for fit check
  },
  fileFilter: fileFilter
});

/**
 * @route   POST /api/fit-check
 * @desc    Process fit check analysis using uploaded user image
 * @access  Public
 * @param   userImage - Image file of the person
 * @returns Generated analysis result image URL
 */
router.post('/fit-check', upload.single('userImage'), handleFitCheck);

// Export router
module.exports = router;
