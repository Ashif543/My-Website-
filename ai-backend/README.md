# AI Body Measurement Backend

This Python Flask backend uses MediaPipe Pose to analyze body measurements from uploaded images and predict clothing sizes.

## Features

- **AI-powered body measurement detection** using Google's MediaPipe Pose
- **Shoulder width calculation** from pose landmarks
- **Size prediction** based on measurement charts
- **RESTful API** with JSON responses

## Requirements

- Python 3.8+
- OpenCV
- MediaPipe
- Flask
- NumPy
- Pillow

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Start the server:
```bash
python app.py
```

Or use the provided startup script:
```bash
start.bat
```

## API Endpoints

### POST /api/analyze-body

Analyzes body measurements from an uploaded image.

**Request:**
```json
{
  "image": "base64_encoded_image",
  "height": 175
}
```

**Response:**
```json
{
  "success": true,
  "recommendedSize": "L",
  "measurements": {
    "shoulderWidthCm": 47.5,
    "shoulderWidthPixels": 120.3
  },
  "confidence": "high"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "AI Body Measurement API",
  "version": "1.0.0"
}
```

## Size Chart

The system uses the following shoulder width measurements (in cm):

- **XS**: 0-38 cm
- **S**: 38-42 cm
- **M**: 42-46 cm
- **L**: 46-50 cm
- **XL**: 50-54 cm
- **XXL**: 54-58 cm
- **XXXL**: 58+ cm

## How It Works

1. **Image Processing**: Receives base64-encoded image
2. **Pose Detection**: Uses MediaPipe Pose to detect body landmarks
3. **Measurement Calculation**: Calculates shoulder width from pose landmarks
4. **Size Prediction**: Maps measurements to clothing sizes
5. **Response**: Returns predicted size and measurements

## Notes

- The system works best with full-body photos where the person is standing upright
- Shoulder detection requires both shoulders to be visible
- Height estimation is based on weight and body type (can be improved with actual height input)
- Confidence levels indicate landmark detection quality

## Troubleshooting

- **"No pose detected"**: Ensure the image contains a clear view of a person
- **"Could not detect shoulders"**: Make sure both shoulders are visible in the image
- **Server errors**: Check that all dependencies are installed correctly
