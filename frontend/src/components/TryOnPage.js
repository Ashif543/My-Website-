import React, { useState, useRef } from 'react';
import Navbar from './Navbar';
import UploadPanel from './UploadPanel';
import GarmentUploadPanel from './GarmentUploadPanel';
import PreviewPanel from './PreviewPanel';
import LoadingOverlay from './LoadingOverlay';
import usePreventBack from '../hooks/usePreventBack';
import Closet from './Closet';
import FitCheckAnalyzer from './FitCheckAnalyzer';

const TryOnPage = () => {
  usePreventBack();
  const [userFile, setUserFile] = useState(null);
  const [clothFile, setClothFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState(null);

  // Ref for smooth scroll to Fit Check section
  const fitCheckRef = useRef(null);

  // Handle smooth scroll to Fit Check section
  const handleFitCheckClick = () => {
    fitCheckRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGarmentSelect = async (image) => {
    try {
      const response = await fetch(image);
      const blob = await response.blob();
      const file = new File([blob], 'selected_garment.png', { type: blob.type });
      setClothFile(file);
    } catch (error) {
      console.error('Error fetching closet image:', error);
    }
  };

  // Add base64 converter
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleTryOn = async () => {
    try {
      if (!userFile || !clothFile) {
        alert("Please select both images");
        return;
      }

      setLoading(true);

      const userBase64 = await toBase64(userFile);
      const clothBase64 = await toBase64(clothFile);

      const response = await fetch("http://localhost:5000/api/tryon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userImage: userBase64,
          clothImage: clothBase64
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message);
      }

      setResultImage(data.result);

    } catch (error) {
      console.error("Virtual try-on error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-gray-800 text-white min-h-screen" style={{ backgroundImage: `radial-gradient(circle at top right, rgba(121, 69, 236, 0.2), transparent 50%)` }}>
      <Navbar onFitCheckClick={handleFitCheckClick} />
      <LoadingOverlay isLoading={loading} />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold">Virtual Try-On Studio</h1>
          <p className="text-gray-300 mt-2 text-lg">Upload your photo and a piece of clothing to see how it looks!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <UploadPanel 
            onImageUpload={(file) => setUserFile(file)} 
            title="1. Upload Your Photo" 
          />
          <GarmentUploadPanel 
            onImageUpload={(file) => setClothFile(file)} 
            title="2. Upload Garment" 
            selectedGarment={clothFile ? URL.createObjectURL(clothFile) : null} 
          />
          <PreviewPanel resultImage={resultImage} isLoading={loading} title="Your New Look" />
        </div>
        <div className="text-center mt-12">
          {!loading && (
            <button 
              onClick={handleTryOn}
              disabled={!userFile || !clothFile}
              className="bg-gradient-to-r from-orange-600 to-purple-700 text-white font-bold py-3 px-12 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-110 hover:shadow-2xl hover:shadow-purple-600/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              Try It On!
            </button>
          )}
          {resultImage && (
            <div className="mt-8">
              <a
                href={resultImage}
                download="your-new-look.png"
                className="bg-green-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl"
              >
                Download Result
              </a>
            </div>
          )}
        </div>
        <Closet onGarmentSelect={handleGarmentSelect} />
        
        {/* Fit Check Analyzer Section */}
        <div ref={fitCheckRef} className="scroll-mt-24">
          <FitCheckAnalyzer />
        </div>
      </div>
    </div>
  );
};

export default TryOnPage;
