from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np
from fastapi.middleware.cors import CORSMiddleware

# Create FastAPI application
app = FastAPI(
    title="SolarVision API",
    description="Solar Power Generation Prediction System",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained models
ac_model = joblib.load("backend/models/ac_model.pkl")
dc_model = joblib.load("backend/models/dc_model.pkl")


# Input data structure
class SolarInput(BaseModel):
    irradiation: float
    ambient_temperature: float
    module_temperature: float


@app.get("/")
def home():
    return {"message": "SolarVision API is running!"}



from typing import Literal

# Prediction API
class PredictionInput(BaseModel):
    irradiation: float
    ambient_temperature: float
    module_temperature: float
    prediction_type: Literal["AC", "DC"]


@app.post("/predict")
def predict_power(data: PredictionInput):

    # Prepare input features
    input_data = np.array([[
        data.irradiation,
        data.ambient_temperature,
        data.module_temperature
    ]])

    # Select model
    if data.prediction_type == "AC":
        prediction = ac_model.predict(input_data)[0]
    else:
        prediction = dc_model.predict(input_data)[0]

    return {
        "prediction_type": data.prediction_type,
        "predicted_power": round(float(prediction), 2)
    }

import pandas as pd
from pathlib import Path

@app.get("/daily-summary")
def get_daily_summary():
    file_path = Path(__file__).parent / "daily_summary.json"

    daily_data = pd.read_json(file_path)

    return daily_data.to_dict(orient="records")