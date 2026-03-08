const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.TEMP_DIR || './temp');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    files: 2
  }
});

/**
 * @route   POST /api/tryon/generate
 * @desc    Process virtual try-on using HuggingFace IDM-VTON
 * @access  Public
 * @param   personImage - Image file of person
 * @param   garmentImage - Image file of garment
 * @returns Generated image as base64
 */
router.post('/generate', upload.fields([
  { name: 'personImage', maxCount: 1 },
  { name: 'garmentImage', maxCount: 1 }
]), async (req, res) => {
  console.log('🚀 Starting virtual try-on request...');
  console.log('📋 Request files:', req.files);

  try {
    // Validate files
    if (!req.files || !req.files.personImage || !req.files.garmentImage) {
      return res.status(400).json({
        success: false,
        error: 'Both person and garment images are required'
      });
    }

    const personFile = req.files.personImage[0];
    const garmentFile = req.files.garmentImage[0];

    console.log(`👤 Person image: ${personFile.originalname}`);
    console.log(`👔 Garment image: ${garmentFile.originalname}`);

    // Call Python script
    const result = await callPythonScript(personFile.path, garmentFile.path);

    // Cleanup temporary files
    cleanupFiles([personFile.path, garmentFile.path]);

    // Return result
    res.json({
      success: true,
      message: 'Virtual try-on completed successfully',
      image: result.image,
      processing_time: result.processing_time
    });

  } catch (error) {
    console.error('❌ Virtual try-on error:', error);
    
    // Cleanup on error
    if (req.files) {
      const filesToCleanup = [];
      if (req.files.personImage) filesToCleanup.push(req.files.personImage[0].path);
      if (req.files.garmentImage) filesToCleanup.push(req.files.garmentImage[0].path);
      cleanupFiles(filesToCleanup);
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process virtual try-on'
    });
  }
});

/**
 * Call Python script for HuggingFace IDM-VTON processing
 */
function callPythonScript(personImagePath, garmentImagePath) {
  return new Promise((resolve, reject) => {
    console.log('🐍 Calling Python script...');
    
    const pythonProcess = spawn('python', [
      path.join(__dirname, '../scripts/vton_processor.py'),
      personImagePath,
      garmentImagePath
    ]);

    let output = '';
    let errorOutput = '';

    // Set timeout for Python process (2 minutes)
    const timeout = setTimeout(() => {
      pythonProcess.kill();
      reject(new Error('Processing timeout - request took too long'));
    }, 120000);

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', (code) => {
      clearTimeout(timeout);
      
      if (code !== 0) {
        console.error('❌ Python script failed with code:', code);
        console.error('❌ Error output:', errorOutput);
        reject(new Error(`Python script failed: ${errorOutput}`));
        return;
      }

      try {
        const result = JSON.parse(output);
        console.log('✅ Python script completed successfully');
        resolve(result);
      } catch (parseError) {
        console.error('❌ Failed to parse Python output:', parseError);
        console.error('❌ Raw output:', output);
        reject(new Error('Invalid response from processing script'));
      }
    });

    pythonProcess.on('error', (err) => {
      clearTimeout(timeout);
      console.error('❌ Python process error:', err);
      reject(new Error(`Failed to start Python process: ${err.message}`));
    });
  });
}

/**
 * Cleanup temporary files
 */
function cleanupFiles(filePaths) {
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🧹 Cleaned up: ${filePath}`);
      }
    } catch (error) {
      console.warn(`⚠️ Warning: Could not clean up ${filePath}:`, error.message);
    }
  });
}

module.exports = router;
