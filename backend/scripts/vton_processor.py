import sys
import json
import base64
import os
from pathlib import Path
from PIL import Image
from gradio_client import Client
from dotenv import load_dotenv
import time

# Load environment variables
load_dotenv()

def process_virtual_tryon(person_image_path, garment_image_path):
    """
    Process virtual try-on using HuggingFace IDM-VTON model
    """
    start_time = time.time()
    
    try:
        # Check HF token
        hf_token = os.getenv('HF_TOKEN')
        if not hf_token:
            raise ValueError('HF_TOKEN environment variable not set')
        
        print(f'🔑 HF Token: {"Configured" if hf_token else "Missing"}')
        print(f'👤 Person image: {person_image_path}')
        print(f'👔 Garment image: {garment_image_path}')
        
        # Initialize Gradio client
        print('🤖 Connecting to HuggingFace IDM-VTON...')
        client = Client("yisol/IDM-VTON", hf_token=hf_token)
        
        # Prepare inputs for the model
        person_input = {
            "name": Path(person_image_path).name, 
            "data": f"file={person_image_path}"
        }
        
        garment_input = {
            "name": Path(garment_image_path).name, 
            "data": f"file={garment_image_path}"
        }
        
        print('🔄 Processing images with IDM-VTON model...')
        
        # Call the model
        result = client.predict(
            dict=person_input,
            garm_img=garment_input,
            garment_des="",
            is_checked=True,
            is_checked_crop=False,
            is_checked_resize=True,
            api_name="/tryon"
        )
        
        print('✅ Model prediction completed')
        
        # Process result
        if isinstance(result, str) and result.startswith('/'):
            # Result is a file path
            print('📁 Result is file path, reading and converting to base64...')
            with open(result, 'rb') as img_file:
                img_base64 = base64.b64encode(img_file.read()).decode('utf-8')
            
            # Clean up result file
            try:
                os.remove(result)
                print('🧹 Cleaned up result file')
            except:
                pass
                
        elif isinstance(result, bytes):
            # Result is bytes
            print('📁 Result is bytes, converting to base64...')
            img_base64 = base64.b64encode(result).decode('utf-8')
        else:
            # Result might be a URL or other format
            print(f'📁 Result type: {type(result)}')
            img_base64 = str(result)
        
        processing_time = time.time() - start_time
        
        output = {
            'success': True,
            'image': f'data:image/png;base64,{img_base64}',
            'processing_time': round(processing_time, 2)
        }
        
        print(f'⏱️ Processing time: {processing_time:.2f} seconds')
        print(json.dumps(output))
        
    except Exception as e:
        processing_time = time.time() - start_time
        error_output = {
            'success': False,
            'error': str(e),
            'processing_time': round(processing_time, 2)
        }
        print(f'❌ Error after {processing_time:.2f} seconds: {str(e)}', file=sys.stderr)
        print(json.dumps(error_output), file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) < 3:
        error_msg = {'success': False, 'error': 'Missing image paths'}
        print(json.dumps(error_msg), file=sys.stderr)
        sys.exit(1)
    
    person_image = sys.argv[1]
    garment_image = sys.argv[2]
    
    # Validate input files exist
    if not os.path.exists(person_image):
        error_msg = {'success': False, 'error': f'Person image not found: {person_image}'}
        print(json.dumps(error_msg), file=sys.stderr)
        sys.exit(1)
    
    if not os.path.exists(garment_image):
        error_msg = {'success': False, 'error': f'Garment image not found: {garment_image}'}
        print(json.dumps(error_msg), file=sys.stderr)
        sys.exit(1)
    
    process_virtual_tryon(person_image, garment_image)
