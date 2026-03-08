# Virtual Try-On Backend

A production-ready Node.js Express backend for virtual try-on functionality using the Replicate API and IDM-VTON model.

## Features

- 🚀 Express.js server with clean architecture
- 📸 Image upload handling with Multer
- 🤖 Integration with Replicate API (IDM-VTON model)
- 🔒 CORS enabled for frontend integration
- ⚡ Async/await with proper error handling
- 📁 Clean folder structure
- 🔧 Environment variable configuration
- 🏥 Health check endpoint

## Project Structure

```
backend/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables (create from .env.example)
├── .env.example           # Environment variables template
├── README.md              # This file
├── uploads/               # Temporary file storage (auto-created)
├── controllers/
│   └── tryOnController.js # Business logic for virtual try-on
└── routes/
    └── tryOn.js          # API routes
```

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Replicate API token:
   ```
   REPLICATE_API_TOKEN=your_actual_replicate_api_token
   ```

3. **Start the server:**
   ```bash
   # Development mode (with nodemon)
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### POST /api/tryon

Process virtual try-on using Replicate API.

**Request:**
- Content-Type: `multipart/form-data`
- Fields:
  - `userImage`: Image file of the person (JPEG/PNG/WebP, max 10MB)
  - `garmentImage`: Image file of the garment (JPEG/PNG/WebP, max 10MB)

**Response:**
```json
{
  "success": true,
  "message": "Virtual try-on completed successfully",
  "result": "generated_image_url"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "Virtual Try-On Backend is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Usage Example

### Frontend Integration

```javascript
const formData = new FormData();
formData.append('userImage', userImageFile);
formData.append('garmentImage', garmentImageFile);

try {
  const response = await fetch('http://localhost:5000/api/tryon', {
    method: 'POST',
    body: formData
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log('Generated image URL:', result.result);
  } else {
    console.error('Error:', result.message);
  }
} catch (error) {
  console.error('Network error:', error);
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REPLICATE_API_TOKEN` | Your Replicate API token | Required |
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `FRONTEND_URL` | Allowed CORS origin | http://localhost:3000 |

## Getting Replicate API Token

1. Sign up at [Replicate](https://replicate.com)
2. Go to your account settings
3. Find your API token
4. Add it to your `.env` file

## Model Information

This backend uses the **IDM-VTON** model by cuuupid:
- Model ID: `cuuupid/idm-vton`
- Purpose: Virtual try-on for garments
- Input: Person image + Garment image
- Output: Generated image with virtual try-on

## Error Handling

The backend includes comprehensive error handling for:
- Missing files
- Invalid file types
- File size limits
- Replicate API errors
- Network issues
- Server errors

## Development

- Uses `nodemon` for auto-restart during development
- CORS enabled for `http://localhost:3000`
- Temporary files are automatically cleaned up
- Detailed logging for debugging

## License

MIT License
