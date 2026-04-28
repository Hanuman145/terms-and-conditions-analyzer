@echo off
echo Starting the Terms and Conditions Analyzer Backend...
cd backend
python -m uvicorn main:app --reload
pause
