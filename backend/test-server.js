/**
 * Test script to verify the backend server setup
 * Run this script to test if the server starts correctly
 */

const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/health',
  method: 'GET',
  timeout: 5000
};

const req = http.request(options, (res) => {
  console.log(`✅ Server responded with status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('✅ Health check response:', response);
      console.log('🎉 Backend server is running correctly!');
    } catch (error) {
      console.log('❌ Invalid JSON response:', data);
    }
  });
});

req.on('error', (error) => {
  if (error.code === 'ECONNREFUSED') {
    console.log('❌ Server is not running. Start it with: npm start');
  } else {
    console.log('❌ Error connecting to server:', error.message);
  }
});

req.on('timeout', () => {
  console.log('❌ Request timed out');
  req.destroy();
});

req.end();
