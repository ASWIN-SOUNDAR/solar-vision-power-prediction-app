
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
import json
from backend.database import get_connection

BASE_DIR = Path(__file__).resolve().parent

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

ac_model = joblib.load(BASE_DIR / "models" / "ac_model.pkl")
dc_model = joblib.load(BASE_DIR / "models" / "dc_model.pkl")


class PredictionInput(BaseModel):
    irradiation: float = Field(ge=0, le=1.3)
    ambient_temperature: float = Field(ge=-50, le=80)
    module_temperature: float = Field(ge=-50, le=110)
    prediction_type: Literal["AC", "DC"]


@app.get("/")
def home():
    return {"message": "SolarVision API is running!"}


@app.post("/predict")
def predict_power(data: PredictionInput):
    input_data = np.array([[
        data.irradiation,
        data.ambient_temperature,
        data.module_temperature
    ]])

    model = ac_model if data.prediction_type == "AC" else dc_model
    prediction = round(float(model.predict(input_data)[0]), 2)

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO prediction_history
                (prediction_type, irradiation, ambient_temperature,
                 module_temperature, predicted_power)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    data.prediction_type,
                    data.irradiation,
                    data.ambient_temperature,
                    data.module_temperature,
                    prediction
                )
            )
    finally:
        connection.close()

    return {
        "prediction_type": data.prediction_type,
        "irradiation": data.irradiation,
        "ambient_temperature": data.ambient_temperature,
        "module_temperature": data.module_temperature,
        "predicted_power": prediction
    }


def read_json(filename):
    file_path = BASE_DIR / filename

    if not file_path.exists():
        return []

    return json.loads(file_path.read_text())


@app.get("/daily-summary")
def get_daily_summary():
    return read_json("daily_summary.json")


@app.get("/hourly-summary")
def get_hourly_summary():
    return read_json("hourly_summary.json")


@app.get("/temperature-summary")
def get_temperature_summary():
    return read_json("temperature_summary.json")


@app.get("/dataset-summary")
def get_dataset_summary():
    return read_json("dataset_summary.json")


@app.get("/model-metrics")
def get_model_metrics():
    return read_json("model_metrics.json")


@app.get("/prediction-history")
def get_prediction_history():
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, prediction_type, irradiation,
                       ambient_temperature, module_temperature,
                       predicted_power, created_at
                FROM prediction_history
                ORDER BY created_at DESC
                """
            )

            records = cursor.fetchall()

            for record in records:
                record["timestamp"] = record["created_at"].isoformat()
                del record["created_at"]

            return records

    finally:
        connection.close()
