from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import logging
import random

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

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

def mock_shoulder_detection(height_cm, weight, body_type):
    """
    Mock shoulder detection for testing purposes
    In production, this would use MediaPipe Pose
    """
    # Generate realistic shoulder width based on height and body type
    base_shoulder_width = height_cm * 0.25  # Rough estimate: shoulder width ~25% of height
    
    # Adjust based on body type
    body_type_adjustments = {
        'slim': 0.9,
        'regular': 1.0,
        'athletic': 1.1,
        'heavy': 1.05
    }
    
    adjustment = body_type_adjustments.get(body_type, 1.0)
    shoulder_width_cm = base_shoulder_width * adjustment
    
    # Add some randomness to simulate detection variance
    shoulder_width_cm += random.uniform(-2, 2)
    
    logger.info(f"Mock shoulder detection: {shoulder_width_cm:.2f} cm for height: {height_cm} cm, body type: {body_type}")
    
    return shoulder_width_cm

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
        
        # For mock version, we'll simulate body type detection
        # In production, this would come from the frontend or be detected from the image
        body_types = ['slim', 'regular', 'athletic', 'heavy']
        detected_body_type = random.choice(body_types)
        
        # Mock shoulder detection
        shoulder_width_cm = mock_shoulder_detection(height_cm, 70, detected_body_type)
        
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
                'detectedBodyType': detected_body_type
            },
            'confidence': 'high',
            'note': 'This is a mock implementation for testing. In production, this would use MediaPipe Pose for actual body measurement detection.'
        }
        
        logger.info(f"Mock analysis completed: {response}")
        return jsonify(response)
            
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Body Measurement API (Mock Version)',
        'version': '1.0.0-mock',
        'note': 'This is a mock implementation for testing purposes'
    })

@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API information"""
    return jsonify({
        'message': 'AI Body Measurement API (Mock Version)',
        'version': '1.0.0-mock',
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
        },
        'note': 'This is a mock implementation. In production, replace with MediaPipe Pose integration.'
    })

if __name__ == '__main__':
    print("Starting AI Body Measurement API (Mock Version)...")
    print("Note: This is a mock implementation for testing purposes.")
    print("In production, replace the mock_shoulder_detection function with actual MediaPipe Pose detection.")
    app.run(host='0.0.0.0', port=5001, debug=True)
