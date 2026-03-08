@echo off
echo Starting AI Body Measurement Backend...
echo.
echo Installing dependencies...
pip install -r requirements.txt
echo.
echo Starting Flask server on port 5001...
echo.
echo API will be available at: http://localhost:5001
echo Health check: http://localhost:5001/health
echo.
python app.py
