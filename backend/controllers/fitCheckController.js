const path = require('path');
const fs = require('fs');

/**
 * Handle fit check analysis request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const handleFitCheck = async (req, res) => {
  try {
    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'User image is required for fit check analysis'
      });
    }

    // Get height and weight from form data
    const height = parseInt(req.body.height);
    const weight = parseInt(req.body.weight);

    if (!height || !weight) {
      return res.status(400).json({
        success: false,
        message: 'Both height and weight are required for size prediction'
      });
    }

    const userImage = req.file;

    console.log('📁 Processing fit check analysis...');
    console.log('👤 User image:', userImage.filename);
    console.log('📏 Height:', height, 'cm');
    console.log('⚖️ Weight:', weight, 'kg');

    // Mock processing delay to simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Size prediction logic based on height and weight
    const predictedSize = predictSize(height, weight);

    // Create a mock result image URL (in production, this would be the processed image)
    // For now, we'll return the uploaded image as a placeholder
    const mockResultUrl = `http://localhost:5000/uploads/${userImage.filename}`;

    // Clean up uploaded file after processing (optional)
    // setTimeout(() => {
    //   try {
    //     fs.unlinkSync(userImage.path);
    //   } catch (cleanupError) {
    //     console.warn('Cleanup warning:', cleanupError.message);
    //   }
    // }, 60000); // Clean up after 1 minute

    res.status(200).json({
      success: true,
      message: 'Fit check analysis completed successfully',
      result: mockResultUrl,
      predictedSize: predictedSize,
      processingTime: '3.0s',
      analysis: {
        fitScore: '85%',
        recommendations: [
          'The outfit fits well overall',
          'Consider adjusting the sleeve length for better proportions',
          'Great color choice for your skin tone'
        ]
      }
    });

  } catch (error) {
    console.error('❌ Fit check analysis error:', error);
    
    // Handle specific error types
    if (error.message.includes('Invalid file type')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.message.includes('File too large')) {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 10MB limit'
      });
    }

    // Generic server error
    res.status(500).json({
      success: false,
      message: 'Internal server error during fit check analysis',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Predict clothing size based on height and weight
 * @param {number} height - Height in cm
 * @param {number} weight - Weight in kg
 * @returns {string} Predicted size (S, M, L, XL, XXL)
 */
const predictSize = (height, weight) => {
  // Simple size prediction logic based on height and weight
  if (height < 160 && weight < 55) {
    return 'S';
  } else if (height < 170 && weight < 70) {
    return 'M';
  } else if (height < 180 && weight < 85) {
    return 'L';
  } else if (height < 190 && weight < 100) {
    return 'XL';
  } else {
    return 'XXL';
  }
};

module.exports = {
  handleFitCheck
};
