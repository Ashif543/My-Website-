const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

// Load environment variables
require("dotenv").config();

// Check REPLICATE_API_TOKEN immediately
console.log('🔑 Environment Variables Loading:');
console.log(`REPLICATE_API_TOKEN: ${process.env.REPLICATE_API_TOKEN ? '✅ Found' : '❌ Missing'}`);
console.log(`NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
console.log(`PORT: ${process.env.PORT || 5000}`);
console.log(`CORS_ORIGIN: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
console.log("REPLICATE TOKEN:", process.env.REPLICATE_API_TOKEN ? "Loaded" : "Missing");

// Import routes
const tryonRoutes = require('./routes/tryonRoutes');

// Create Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// JSON body parsing with increased limit
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again after 15 minutes',
    error_code: 'RATE_LIMIT'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// CORS configuration - specifically for localhost:3000
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001'
    ];
    
    if (process.env.NODE_ENV === 'production' && process.env.CORS_ORIGIN) {
      allowedOrigins.push(process.env.CORS_ORIGIN);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('🚫 CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Handle preflight requests
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.status(200).send();
});

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const origin = req.headers.origin || 'No origin';
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - Origin: ${origin}`);
  next();
});

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure uploads directory exists
const uploadsDir = process.env.UPLOADS_DIR || './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log(`📁 Created uploads directory: ${uploadsDir}`);
}

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
console.log('🔗 Registering routes...');
app.use('/api/tryon', tryonRoutes);
console.log('✅ Routes registered: GET /api/tryon, POST /api/tryon');

// Test route for debugging
app.get('/test', (req, res) => {
  console.log('🧪 Test route hit');
  res.json({ message: 'Backend working', timestamp: new Date().toISOString() });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'Backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    replicate_token_configured: !!process.env.REPLICATE_API_TOKEN,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    routes: {
      tryon: 'POST /api/tryon',
      health: 'GET /health'
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Virtual Try-On Backend API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      tryOn: 'POST /api/tryon',
      tryOnInfo: 'GET /api/tryon'
    },
    documentation: 'https://github.com/your-repo/virtual-tryon',
    cors: {
      origin: 'http://localhost:3000',
      credentials: true
    },
    features: [
      'HuggingFace IDM-VTON Integration',
      'Memory-based file storage',
      '5-minute request timeout',
      'Comprehensive error handling',
      'Rate limiting',
      'CORS enabled'
    ]
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`❌ 404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    available_routes: [
      'GET /',
      'GET /health',
      'GET /api/tryon',
      'POST /api/tryon'
    ]
  });
});

// CORS-specific error handler
app.use((err, req, res, next) => {
  if (err.message === 'Not allowed by CORS') {
    console.log('🚫 CORS Error:', err.message);
    return res.status(403).json({
      success: false,
      error: 'CORS policy violation',
      message: 'This origin is not allowed to access this resource',
      error_code: 'CORS_ERROR'
    });
  }
  next(err);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('🔥 Global error:', err);
  
  // Default error
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
    error_code: 'INTERNAL_ERROR',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Virtual Try-On Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API endpoint: http://localhost:${PORT}/api/tryon`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 Replicate Token: ${process.env.REPLICATE_API_TOKEN ? '✅ Configured' : '❌ Missing'}`);
  console.log(`🔗 Frontend URL: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
  console.log(`⏱️ Request timeout: 5 minutes`);
  console.log(`📁 Upload storage: Memory (optimized)\n`);
});

module.exports = app;
