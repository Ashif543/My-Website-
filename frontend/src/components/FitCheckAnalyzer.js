import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';

const FitCheckAnalyzer = () => {
  const [userImage, setUserImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [predictedSize, setPredictedSize] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Form states for height and weight
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  // Handle user image upload
  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUserImage({ file, url: imageUrl });
      setResultImage(null); // Clear previous result
      setError(null);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    multiple: false,
  });

  // Handle fit check analysis
  const handleAnalyzeFit = async () => {
    if (!userImage) {
      setError('Please upload an image first');
      return;
    }

    if (!height || !weight) {
      setError('Please enter both height and weight');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPredictedSize(null);

    try {
      const formData = new FormData();
      formData.append('userImage', userImage.file);
      formData.append('height', height);
      formData.append('weight', weight);

      console.log('🚀 Sending fit check analysis request...');
      console.log('📏 Height:', height, 'cm');
      console.log('⚖️ Weight:', weight, 'kg');

      const response = await fetch('http://localhost:5000/api/fit-check', {
        method: 'POST',
        body: formData
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Response received:', result);

      if (result.success && result.result) {
        setResultImage(result.result);
        setPredictedSize(result.predictedSize || 'N/A');
        console.log('✅ Fit check analysis completed successfully');
      } else {
        throw new Error(result.message || 'Invalid response format');
      }

    } catch (error) {
      console.error('❌ Fit check analysis error:', error);
      setError(error.message || 'Failed to analyze fit');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8" style={{ backgroundImage: `radial-gradient(circle at center, rgba(121, 69, 236, 0.1), transparent 50%)` }}>
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Fit Check Analyzer</h2>
          <p className="text-gray-300 text-lg">Upload your photo to analyze the fit and get AI-powered recommendations</p>
        </div>

        {/* Two Box Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Left Box: User Image Upload */}
          <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-xl p-6 h-full">
            <h3 className="text-xl font-semibold text-white mb-4">Upload Your Photo</h3>
            <div
              {...getRootProps()}
              className={`w-full h-64 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 mb-6 ${
                isDragActive 
                  ? 'border-purple-500 bg-purple-900 bg-opacity-20' 
                  : 'border-gray-600 hover:border-purple-500 hover:bg-gray-800 hover:bg-opacity-30'
              }`}
            >
              <input {...getInputProps()} />
              {userImage ? (
                <img
                  src={userImage.url}
                  alt="User uploaded"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="text-center text-gray-300">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                  </svg>
                  <p className="text-lg font-medium mb-2">
                    {isDragActive ? 'Drop your image here' : 'Drag & drop your image here'}
                  </p>
                  <p className="text-sm">or click to browse</p>
                  <p className="text-xs text-gray-400 mt-2">Supports: JPG, PNG, WebP (max 10MB)</p>
                </div>
              )}
            </div>
            
            {/* Height and Weight Input Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Enter height in cm"
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-gray-700 transition-all"
                  min="100"
                  max="250"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Enter weight in kg"
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-gray-700 transition-all"
                  min="30"
                  max="200"
                />
              </div>
            </div>
          </div>

          {/* Right Box: Result Image Preview */}
          <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-xl p-6 h-full">
            <h3 className="text-xl font-semibold text-white mb-4">Analysis Result</h3>
            <div className="w-full h-64 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center mb-6">
              {isLoading ? (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-gray-300">Analyzing your fit...</p>
                </div>
              ) : resultImage ? (
                <img
                  src={resultImage}
                  alt="Fit analysis result"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  <p className="text-lg">Your analysis result will appear here</p>
                </div>
              )}
            </div>
            
            {/* Predicted Size Display */}
            {predictedSize && (
              <div className="bg-gradient-to-r from-purple-600 to-orange-600 rounded-lg p-4 text-center">
                <p className="text-white text-sm font-medium mb-1">Recommended Size</p>
                <p className="text-white text-3xl font-bold">{predictedSize}</p>
              </div>
            )}
          </div>
        </div>

        {/* Analyze Fit Button */}
        <div className="text-center">
          <button
            onClick={handleAnalyzeFit}
            disabled={!userImage || !height || !weight || isLoading}
            className="bg-gradient-to-r from-orange-600 to-purple-700 text-white font-bold py-3 px-12 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-110 hover:shadow-2xl hover:shadow-purple-600/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
          >
            {isLoading ? 'Analyzing...' : 'Analyze with AI'}
          </button>

          {/* Error Display */}
          {error && (
            <p className="mt-4 text-red-400 font-medium">{error}</p>
          )}

          {/* Download Button for Results */}
          {resultImage && (
            <div className="mt-8">
              <a
                href={resultImage}
                download="fit-check-result.png"
                className="bg-green-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl inline-block"
              >
                Download Result
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FitCheckAnalyzer;
