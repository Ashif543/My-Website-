console.log('🧪 Starting server test...');

try {
  console.log('📁 Loading dotenv...');
  const dotenv = require('dotenv');
  dotenv.config();
  console.log('✅ dotenv loaded');

  console.log('📁 Loading express...');
  const express = require('express');
  console.log('✅ express loaded');

  console.log('📁 Loading other modules...');
  const cors = require('cors');
  const path = require('path');
  const fs = require('fs');
  console.log('✅ all modules loaded');

  console.log('🔑 Checking environment...');
  console.log('REPLICATE_API_TOKEN:', process.env.REPLICATE_API_TOKEN ? 'Present' : 'Missing');
  console.log('PORT:', process.env.PORT || 5000);

  console.log('🚀 Creating app...');
  const app = express();
  console.log('✅ app created');

  console.log('🚀 Starting server...');
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🎉 Server running on port ${PORT}`);
  });

} catch (error) {
  console.error('❌ Error:', error);
  console.error('Stack:', error.stack);
}
