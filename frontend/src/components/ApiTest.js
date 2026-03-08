/**
 * Test component to verify API integration
 * This can be used for testing the backend connection
 */

import React, { useState } from 'react';
import { performVirtualTryOn, checkBackendHealth } from '../services/api';

const ApiTest = () => {
  const [testResult, setTestResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const testHealthCheck = async () => {
    setIsLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      setTestResult({
        type: 'health',
        success: isHealthy,
        message: isHealthy ? 'Backend is running and healthy' : 'Backend is not responding'
      });
    } catch (error) {
      setTestResult({
        type: 'health',
        success: false,
        message: `Health check failed: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testWithSampleFiles = async () => {
    setIsLoading(true);
    try {
      // Create sample files for testing (you would replace these with actual file inputs)
      // This is just to show the structure
      setTestResult({
        type: 'info',
        success: true,
        message: 'To test the full API, upload actual image files through the main interface'
      });
    } catch (error) {
      setTestResult({
        type: 'api',
        success: false,
        message: `API test failed: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg max-w-md mx-auto">
      <h3 className="text-white text-lg font-semibold mb-4">API Connection Test</h3>
      
      <div className="space-y-3">
        <button
          onClick={testHealthCheck}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test Backend Health'}
        </button>

        <button
          onClick={testWithSampleFiles}
          disabled={isLoading}
          className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:opacity-50"
        >
          API Info
        </button>
      </div>

      {testResult && (
        <div className={`mt-4 p-3 rounded ${testResult.success ? 'bg-green-900' : 'bg-red-900'}`}>
          <p className="text-white text-sm">
            <strong>{testResult.type === 'health' ? 'Health Check' : testResult.type === 'api' ? 'API Test' : 'Info'}:</strong> {testResult.message}
          </p>
        </div>
      )}
    </div>
  );
};

export default ApiTest;
