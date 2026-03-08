import React, { useState } from 'react';

const VirtualTryOn = () => {
  const [userImage, setUserImage] = useState(null);
  const [dressImage, setDressImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUserImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUserImage(file);
      setError(null);
    }
  };

  const handleDressImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setDressImage(file);
      setError(null);
    }
  };

  const handleTryOn = async () => {
    if (!userImage || !dressImage) {
      setError('Please upload both your photo and a cloth image.');
      return;
    }

    setIsLoading(true);
    setResultImage(null);
    setError(null);

    const formData = new FormData();
    formData.append('human', userImage);
    formData.append('cloth', dressImage);

    // Try both possible backend URLs
    const backendUrls = [
      'http://127.0.0.1:5000/tryon',
      'http://localhost:5000/tryon'
    ];

    let success = false;
    let lastError = null;

    for (const url of backendUrls) {
      try {
        console.log(`🔗 Trying backend URL: ${url}`);
        
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        });

        console.log(`📡 Response status: ${response.status}`);
        console.log(`📡 Response headers:`, response.headers);

        if (!response.ok) {
          const errorData = await response.json();
          const errorMessage = errorData.error || `API request failed with status: ${response.status}`;
          console.error(`❌ Error from ${url}:`, errorMessage);
          throw new Error(errorMessage);
        }

        // Check if the response is an image (AI result) or JSON error
        const contentType = response.headers.get('content-type');
        console.log(`📄 Content-Type: ${contentType}`);
        
        if (contentType && contentType.startsWith('image/')) {
          // This is the AI-generated result image
          const imageBlob = await response.blob();
          const imageUrl = URL.createObjectURL(imageBlob);
          setResultImage(imageUrl);
          console.log(`✅ AI result received from ${url} and displayed`);
          success = true;
          break;
        } else {
          // If it's not an image, it's an error
          const errorData = await response.json();
          const errorMessage = errorData.error || 'Unexpected response format';
          console.error(`❌ Non-image response from ${url}:`, errorMessage);
          throw new Error(errorMessage);
        }

      } catch (err) {
        console.error(`💥 Failed to connect to ${url}:`, err);
        console.error(`💥 Full error details:`, {
          message: err.message,
          stack: err.stack,
          name: err.name
        });
        lastError = err;
        continue; // Try next URL
      }
    }

    if (!success) {
      setError(`Connection failed: ${lastError?.message || 'Could not connect to backend. Please ensure the backend is running on port 5000.'}`);
      console.error('All backend URLs failed:', lastError);
    }

    setIsLoading(false);
  };

  const resetImages = () => {
    setUserImage(null);
    setDressImage(null);
    setResultImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Virtual Try-On Studio</h1>
          <p className="text-gray-600">Upload your photo and try on different outfits instantly</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Box 1: User Image Upload */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Photo</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
              {userImage ? (
                <div className="space-y-4">
                  <img 
                    src={URL.createObjectURL(userImage)} 
                    alt="User" 
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setUserImage(null)}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-gray-400">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <label className="cursor-pointer">
                    <span className="text-sm text-gray-600">Click to upload your photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUserImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Box 2: Cloth Image Upload */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Clothing Item</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-pink-400 transition-colors">
              {dressImage ? (
                <div className="space-y-4">
                  <img 
                    src={URL.createObjectURL(dressImage)} 
                    alt="Cloth" 
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setDressImage(null)}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-gray-400">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <label className="cursor-pointer">
                    <span className="text-sm text-gray-600">Click to upload clothing item</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleDressImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Box 3: Result Display */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">New Look</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center min-h-[300px] flex items-center justify-center">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                  <p className="text-gray-600">Processing...</p>
                  <p className="text-sm text-gray-400">AI is working on your virtual try-on</p>
                </div>
              ) : resultImage ? (
                <div className="space-y-4">
                  <img 
                    src={resultImage} 
                    alt="Result" 
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = resultImage;
                      link.download = 'virtual-tryon-result.png';
                      link.click();
                    }}
                    className="text-sm bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    Download Result
                  </button>
                </div>
              ) : (
                <div className="text-gray-400">
                  <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm">Your virtual try-on result will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={handleTryOn}
            disabled={isLoading || !userImage || !dressImage}
            className={`px-8 py-3 rounded-lg font-semibold text-white transition-all ${
              isLoading || !userImage || !dressImage
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105'
            }`}
          >
            {isLoading ? 'Processing...' : 'Try Now'}
          </button>
          
          <button
            onClick={resetImages}
            className="px-8 py-3 rounded-lg font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Reset All
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 max-w-2xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">How to Use</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-semibold">1</span>
                <p>Upload a clear photo of yourself standing in a neutral pose</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center font-semibold">2</span>
                <p>Upload an image of the clothing item you want to try on</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-semibold">3</span>
                <p>Click "Try Now" and wait for the AI to generate your virtual try-on</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualTryOn;
