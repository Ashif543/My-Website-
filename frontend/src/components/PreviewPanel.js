import React from 'react';

const PreviewPanel = ({ resultImage, isLoading, title }) => {
  return (
    <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-xl p-6 h-full flex flex-col items-center justify-center text-center transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-purple-500 hover:bg-opacity-70 cursor-pointer">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div className="w-full h-full border-2 border-dashed border-gray-700 rounded-lg flex flex-col items-center justify-center relative">
        {isLoading ? (
          <div className="text-gray-300">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600"></div>
          </div>
        ) : resultImage ? (
          <img src={resultImage} alt="Virtual Try-On Result" className="w-full h-full object-contain rounded-lg" />
        ) : (
          <div className="text-gray-300">
            <p>Your new look will appear here!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;
