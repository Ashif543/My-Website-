import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

const GarmentUploadPanel = ({ onImageUpload, title, selectedGarment }) => {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (selectedGarment) {
      setPreview(selectedGarment);
    }
  }, [selectedGarment]);

  const onDrop = useCallback(acceptedFiles => {
    const file = acceptedFiles[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
      onImageUpload(file); // Pass the file object directly
    }
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png']
    },
    multiple: false,
  });

  return (
    <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-xl p-6 h-full flex flex-col items-center justify-center text-center transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-purple-500 hover:bg-opacity-70 cursor-pointer">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div {...getRootProps()} className={`w-full h-full border-2 border-dashed border-gray-700 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-colors ${isDragActive ? 'border-purple-600' : ''}`}>
        <input {...getInputProps()} />
        {preview ? (
          <img src={preview} alt="Garment Preview" className="w-full h-full object-contain rounded-lg" />
        ) : (
          <div className="text-gray-300">
            <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l-1.586-1.586a2 2 0 00-2.828 0L6 14m6-6l.586-.586a2 2 0 012.828 0L20 12M4 16V6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2z"></path></svg>
            <p>Click to upload</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GarmentUploadPanel;
