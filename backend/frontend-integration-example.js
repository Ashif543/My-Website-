/**
 * Example: How to integrate the backend with your React frontend
 * This shows the API call structure for your TryOnPage.js component
 */

// Example function to call the backend API
export const callVirtualTryOnAPI = async (userImageFile, garmentImageFile) => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('userImage', userImageFile);
    formData.append('garmentImage', garmentImageFile);

    // Call your backend API
    const response = await fetch('http://localhost:5000/api/tryon', {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header - let browser set it with boundary
    });

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        imageUrl: result.result
      };
    } else {
      throw new Error(result.message || 'Virtual try-on failed');
    }
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Example usage in your React component:
/*
const handleTryOn = async () => {
  if (!userFile || !garmentFile) {
    setError('Please upload both user and garment images');
    return;
  }

  setIsLoading(true);
  setError(null);

  try {
    const result = await callVirtualTryOnAPI(userFile, garmentFile);
    setResultImageUrl(result.imageUrl);
  } catch (error) {
    setError(error.message);
  } finally {
    setIsLoading(false);
  }
};
*/
