const express = require('express');
const { handleVirtualTryOn } = require('../controllers/tryonController');

const router = express.Router();

console.log('🔧 tryonRoutes module loaded');

console.log('📝 POST route handler setup starting...');

/**
 * @route   POST /api/tryon
 * @desc    Process virtual try-on using Replicate IDM-VTON model
 * @access  Public
 * @param   userImage - Base64 string of person image (with data URI prefix)
 * @param   clothImage - Base64 string of garment image (with data URI prefix)
 * @returns Generated try-on image from Replicate API
 */
router.post('/', handleVirtualTryOn);

console.log('✅ POST / route registered in tryonRoutes');

// Add a GET endpoint for testing API availability
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Virtual try-on API is available',
    endpoint: 'POST /api/tryon',
    required_fields: {
      userImage: 'Base64 string (with data URI prefix)',
      clothImage: 'Base64 string (with data URI prefix)'
    },
    supported_formats: ['data:image/jpeg;base64', 'data:image/png;base64', 'data:image/webp;base64'],
    example_request: {
      userImage: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...',
      clothImage: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...'
    }
  });
});

console.log('✅ GET / route registered in tryonRoutes');

module.exports = router;
console.log('🚀 tryonRoutes module exported');
