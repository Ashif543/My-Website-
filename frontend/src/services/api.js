/**
 * API Service for Virtual Try-On Backend
 * Handles all communication with the backend server
 */

const API_BASE_URL = 'http://localhost:5000';

/**
 * Convert file to base64 string
 * @param {File} file - Image file to convert
 * @returns {Promise<string>} Base64 string with data URI prefix
 */
const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });

/**
 * Send virtual try-on request to backend
 * @param {File} userImage - User's photo file
 * @param {File} garmentImage - Garment image file
 * @returns {Promise<{success: boolean, result: string, message?: string}>}
 */
export const performVirtualTryOn = async (userImage, garmentImage) => {
  // Validate inputs
  if (!userImage || !garmentImage) {
    throw new Error('Both user image and garment image are required');
  }

  // Validate file types (should be images)
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(userImage.type) || !allowedTypes.includes(garmentImage.type)) {
    throw new Error('Only JPEG, PNG, and WebP image formats are supported');
  }

  // Validate file sizes (max 10MB each as per backend limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (userImage.size > maxSize || garmentImage.size > maxSize) {
    throw new Error('Image files must be smaller than 10MB each');
  }

  try {
    console.log('🚀 Converting images to base64...');
    
    // Convert files to base64
    const userBase64 = await toBase64(userImage);
    const clothBase64 = await toBase64(garmentImage);

    console.log('� User file converted:', userImage.name, userImage.type);
    console.log('👔 Garment file converted:', garmentImage.name, garmentImage.type);
    console.log('📊 User base64 length:', userBase64.length);
    console.log('📊 Cloth base64 length:', clothBase64.length);

    // Send POST request to backend as JSON
    const response = await fetch(`${API_BASE_URL}/api/tryon`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userImage: userBase64,
        clothImage: clothBase64
      })
    });

    console.log('📡 Response status:', response.status, response.statusText);

    // Handle HTTP errors
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        // If we can't parse error response, use status text
        console.warn('Could not parse error response:', parseError);
      }
      
      throw new Error(errorMessage);
    }

    // Parse successful response
    const result = await response.json();
    console.log('✅ Response received:', result);

    // Validate response format
    if (!result.success) {
      throw new Error(result.message || 'Backend returned unsuccessful response');
    }

    if (!result.result) {
      throw new Error('No result in backend response');
    }

    return result;

  } catch (error) {
    console.error('❌ Virtual try-on API error:', error);
    
    // Re-throw with additional context if needed
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(`Cannot connect to backend server at ${API_BASE_URL}. Please ensure the backend is running.`);
    }
    
    throw error;
  }
};

/**
 * Check if backend server is running
 * @returns {Promise<boolean>}
 */
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      timeout: 5000
    });
    
    return response.ok;
  } catch (error) {
    console.warn('Backend health check failed:', error.message);
    return false;
  }
};
