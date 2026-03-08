import React, { useState } from 'react';

const VirtualTryOn = () => {
  const [personImage, setPersonImage] = useState(null);
  const [garmentImage, setGarmentImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [processingTime, setProcessingTime] = useState(null);

  // Handle file changes
  const handlePersonImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPersonImage(file);
      setError(null); // Clear previous errors
    }
  };

  const handleGarmentImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setGarmentImage(file);
      setError(null); // Clear previous errors
    }
  };

  // Handle form submission
  const handleTryOn = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!personImage || !garmentImage) {
      setError('Please upload both person and garment images');
      return;
    }

    // Reset states
    setLoading(true);
    setError(null);
    setResultImage(null);
    setProcessingTime(null);

    // Create FormData
    const formData = new FormData();
    formData.append('person', personImage);
    formData.append('garment', garmentImage);

    try {
      console.log('🚀 Sending virtual try-on request...');
      
      const response = await fetch('http://localhost:5000/api/tryon', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Backend error response:', errorData);
        
        // Handle specific error cases
        if (response.status === 503 && errorData.error_code === 'MODEL_LOADING') {
          throw new Error('AI model is loading. Please try again in a moment.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        } else if (response.status === 408) {
          throw new Error('Request timed out. The AI model is taking longer than expected.');
        } else {
          throw new Error(errorData.message || `Server error: ${response.status}`);
        }
      }

      const data = await response.json();
      console.log('✅ Response received:', data);

      if (data.success === false) {
        throw new Error(data.message || 'Processing failed');
      }

      // Success - set result
      setResultImage(data.output_image);
      setProcessingTime(data.processing_time);
      console.log('🎉 Virtual try-on completed successfully');
      
    } catch (err) {
      console.error('❌ Virtual try-on error:', err);
      setError(err.message || 'An error occurred during processing');
    } finally {
      setLoading(false);
    }
  };

  // Reset all states
  const handleReset = () => {
    setPersonImage(null);
    setGarmentImage(null);
    setResultImage(null);
    setError(null);
    setProcessingTime(null);
    setLoading(false);
    
    // Reset file inputs
    const personInput = document.getElementById('person-image');
    const garmentInput = document.getElementById('garment-image');
    if (personInput) personInput.value = '';
    if (garmentInput) garmentInput.value = '';
  };

  return (
    <div className="virtual-tryon-container" style={{ 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif' 
    }}>
      <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        Virtual Try-On
      </h1>
      
      <form onSubmit={handleTryOn} style={{ marginBottom: '30px' }}>
        {/* Person Image Upload */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: 'bold',
            color: '#555'
          }}>
            👤 Person Image:
          </label>
          <input 
            id="person-image"
            type="file" 
            accept="image/*" 
            onChange={handlePersonImageChange}
            disabled={loading}
            style={{ 
              width: '100%', 
              padding: '10px', 
              border: '2px dashed #ccc', 
              borderRadius: '8px',
              fontSize: '16px',
              backgroundColor: loading ? '#f5f5f5' : 'white',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          />
          {personImage && (
            <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
              ✅ Selected: {personImage.name} ({(personImage.size / 1024 / 1024).toFixed(2)} MB)
            </div>
          )}
        </div>

        {/* Garment Image Upload */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: 'bold',
            color: '#555'
          }}>
            👔 Garment Image:
          </label>
          <input 
            id="garment-image"
            type="file" 
            accept="image/*" 
            onChange={handleGarmentImageChange}
            disabled={loading}
            style={{ 
              width: '100%', 
              padding: '10px', 
              border: '2px dashed #ccc', 
              borderRadius: '8px',
              fontSize: '16px',
              backgroundColor: loading ? '#f5f5f5' : 'white',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          />
          {garmentImage && (
            <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
              ✅ Selected: {garmentImage.name} ({(garmentImage.size / 1024 / 1024).toFixed(2)} MB)
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            type="submit" 
            disabled={loading || !personImage || !garmentImage}
            style={{
              flex: 1,
              padding: '15px',
              backgroundColor: (loading || !personImage || !garmentImage) ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: (loading || !personImage || !garmentImage) ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
          >
            {loading && (
              <div 
                style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid #ffffff',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}
              />
            )}
            {loading ? 'Processing...' : 'Try It On'}
          </button>
          
          <button 
            type="button"
            onClick={handleReset}
            disabled={loading}
            style={{
              padding: '15px 30px',
              backgroundColor: loading ? '#ccc' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s'
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {/* Error Display */}
      {error && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: '1px solid #f5c6cb',
          fontSize: '16px'
        }}>
          <strong>❌ Error:</strong> {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ 
          textAlign: 'center', 
          padding: '30px', 
          backgroundColor: '#e7f3ff', 
          borderRadius: '8px',
          border: '1px solid #b3d9ff',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: '18px', color: '#0066cc', marginBottom: '10px' }}>
            🔄 Processing your images...
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>
            This may take 1-3 minutes. Please don't close this window.
          </div>
          <div style={{ 
            marginTop: '20px',
            width: '40px',
            height: '40px',
            border: '4px solid #b3d9ff',
            borderTop: '4px solid #0066cc',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }} />
        </div>
      )}

      {/* Result Display */}
      {resultImage && (
        <div style={{ 
          marginTop: '30px', 
          textAlign: 'center',
          padding: '20px',
          backgroundColor: '#f8fff8',
          borderRadius: '12px',
          border: '1px solid #d4edda'
        }}>
          <h2 style={{ color: '#333', marginBottom: '20px' }}>
            ✨ Your New Look
          </h2>
          
          <img 
            src={resultImage} 
            alt="Virtual Try-On Result" 
            style={{ 
              maxWidth: '100%', 
              height: 'auto',
              maxHeight: '500px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              border: '1px solid #ddd',
              marginBottom: '15px'
            }}
          />
          
          <div style={{ fontSize: '16px', color: '#666', marginBottom: '10px' }}>
            🎉 Virtual try-on completed successfully!
          </div>
          
          {processingTime && (
            <div style={{ fontSize: '14px', color: '#888' }}>
              ⏱️ Processing time: {(processingTime / 1000).toFixed(1)} seconds
            </div>
          )}
        </div>
      )}

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default VirtualTryOn;
