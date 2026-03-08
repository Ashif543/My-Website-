from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
from PIL import Image
import io
import base64
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize MediaPipe Pose
mp_pose = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils

# Shirt size chart (shoulder width in cm)
SHIRT_SIZE_CHART = {
    'XS': {'min': 0, 'max': 38},
    'S': {'min': 38, 'max': 42},
    'M': {'min': 42, 'max': 46},
    'L': {'min': 46, 'max': 50},
    'XL': {'min': 50, 'max': 54},
    'XXL': {'min': 54, 'max': 58},
    'XXXL': {'min': 58, 'max': 100}
}

def calculate_shoulder_width(landmarks, image_shape):
    """
    Calculate shoulder width in pixels using shoulder landmarks
    Uses landmarks 11 (left shoulder) and 12 (right shoulder)
    """
    try:
        # Get shoulder landmarks
        left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
        right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
        
        # Calculate pixel distance between shoulders
        left_shoulder_x = left_shoulder.x * image_shape[1]
        right_shoulder_x = right_shoulder.x * image_shape[1]
        
        shoulder_width_pixels = abs(right_shoulder_x - left_shoulder_x)
        
        logger.info(f"Shoulder width in pixels: {shoulder_width_pixels:.2f}")
        
        return shoulder_width_pixels
        
    except Exception as e:
        logger.error(f"Error calculating shoulder width: {str(e)}")
        return None

def pixels_to_cm(pixels, height_cm):
    """
    Convert pixel distance to cm using user's height as reference
    Assumes the person is standing upright in the image
    """
    try:
        # Use vertical distance from head to feet as reference
        # This is a simplified approach - in production, you'd want more sophisticated calibration
        # For now, we'll use a rough conversion factor
        # Average human height in pixels when standing upright in a typical photo
        avg_height_pixels = 400  # This can be adjusted based on your image composition
        
        if avg_height_pixels > 0:
            pixels_per_cm = avg_height_pixels / height_cm
            shoulder_width_cm = pixels / pixels_per_cm
            logger.info(f"Shoulder width in cm: {shoulder_width_cm:.2f}")
            return shoulder_width_cm
        else:
            return None
            
    except Exception as e:
        logger.error(f"Error converting pixels to cm: {str(e)}")
        return None

def predict_shirt_size(shoulder_width_cm):
    """
    Predict shirt size based on shoulder width
    """
    try:
        if shoulder_width_cm is None:
            return None
            
        for size, dimensions in SHIRT_SIZE_CHART.items():
            if dimensions['min'] <= shoulder_width_cm < dimensions['max']:
                logger.info(f"Predicted size: {size} for shoulder width: {shoulder_width_cm:.2f} cm")
                return size
        
        # If no size matches, return the largest
        return 'XXXL'
        
    except Exception as e:
        logger.error(f"Error predicting shirt size: {str(e)}")
        return None

@app.route('/api/analyze-body', methods=['POST'])
def analyze_body():
    """
    Analyze body measurements from uploaded image
    Expected JSON payload:
    {
        "image": "base64_encoded_image",
        "height": 175  # user height in cm
    }
    """
    try:
        # Get JSON data
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        image_data = data.get('image')
        height_cm = data.get('height')
        
        if not image_data or not height_cm:
            return jsonify({'error': 'Image and height are required'}), 400
        
        # Decode base64 image
        try:
            # Remove data URL prefix if present
            if 'base64,' in image_data:
                image_data = image_data.split('base64,')[1]
            
            # Decode image
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes))
            
            # Convert to OpenCV format
            image_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            
        except Exception as e:
            logger.error(f"Error processing image: {str(e)}")
            return jsonify({'error': 'Invalid image format'}), 400
        
        # Run MediaPipe Pose detection
        with mp_pose.Pose(
            static_image_mode=True,
            model_complexity=1,
            enable_segmentation=False,
            min_detection_confidence=0.5
        ) as pose:
            
            # Convert BGR to RGB for MediaPipe
            image_rgb = cv2.cvtColor(image_cv, cv2.COLOR_BGR2RGB)
            results = pose.process(image_rgb)
            
            if not results.pose_landmarks:
                return jsonify({'error': 'No pose detected in image'}), 400
            
            # Calculate shoulder width
            shoulder_width_pixels = calculate_shoulder_width(
                results.pose_landmarks.landmark, 
                image_cv.shape
            )
            
            if shoulder_width_pixels is None:
                return jsonify({'error': 'Could not detect shoulders'}), 400
            
            # Convert to cm
            shoulder_width_cm = pixels_to_cm(shoulder_width_pixels, height_cm)
            
            if shoulder_width_cm is None:
                return jsonify({'error': 'Could not calculate measurements'}), 400
            
            # Predict shirt size
            recommended_size = predict_shirt_size(shoulder_width_cm)
            
            if recommended_size is None:
                return jsonify({'error': 'Could not predict size'}), 400
            
            # Return results
            response = {
                'success': True,
                'recommendedSize': recommended_size,
                'measurements': {
                    'shoulderWidthCm': round(shoulder_width_cm, 2),
                    'shoulderWidthPixels': round(shoulder_width_pixels, 2)
                },
                'confidence': 'high' if results.pose_landmarks.landmark[mp_pose.PoseLandmark.LEFT_SHOULDER].visibility > 0.8 and 
                            results.pose_landmarks.landmark[mp_pose.PoseLandmark.RIGHT_SHOULDER].visibility > 0.8 else 'medium'
            }
            
            logger.info(f"Analysis completed: {response}")
            return jsonify(response)
            
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Body Measurement API',
        'version': '1.0.0'
    })

@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API information"""
    return jsonify({
        'message': 'AI Body Measurement API',
        'version': '1.0.0',
        'endpoints': {
            'health': '/health',
            'analyze': '/api/analyze-body (POST)',
        },
        'usage': {
            'analyze': {
                'method': 'POST',
                'content-type': 'application/json',
                'body': {
                    'image': 'base64_encoded_image',
                    'height': 'user_height_in_cm'
                }
            }
        }
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
