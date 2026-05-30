from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import os
from typing import Optional
from dotenv import load_dotenv

from engine.inference_engine import process_scan, validate_face
from engine.simulation_engine import generate_simulation

load_dotenv()

app = FastAPI(title="Formora ML API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok", "service": "formora-ml-api"}

@app.post("/validate")
async def validate_capture(file: UploadFile = File(...)):
    """
    Endpoint for 'The Cam' guided capture.
    Validates face centering, tilt, and distance.
    """
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            return {"status": "error", "reason": "CORRUPT_IMAGE"}
            
        is_valid, reason, landmarks, reliable = validate_face(img)
        
        return {
            "is_valid": is_valid,
            "reason": reason,
            "reliable": reliable
        }
    except Exception as e:
        print(f"❌ [Validation Error]: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
async def analyze_skin(file: UploadFile = File(...)):
    """
    Omorfia-integrated skin analysis engine.
    """
    try:
        contents = await file.read()
        result = process_scan(contents)
        
        if result.get("status") == "failed":
            return {"status": "error", "message": result.get("reason")}
            
        return result
    except Exception as e:
        print(f"❌ [Analysis Error]: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/simulate")
async def simulate_treatment(
    image_url: str = Form(...),
    treatment_type: str = Form(...)
):
    """
    Formora hyper-realistic simulation engine.
    """
    try:
        result = await generate_simulation(image_url, treatment_type)
        return result
    except Exception as e:
        print(f"❌ [Simulation Error]: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
