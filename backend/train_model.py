
import pandas as pd
import numpy as np
import joblib
import json
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Project paths
ROOT = Path(__file__).resolve().parent
BACKEND = ROOT
DATASET = BACKEND / "dataset"
MODELS = BACKEND / "models"

MODELS.mkdir(parents=True, exist_ok=True)

# Load datasets
weather = pd.read_csv(DATASET / "Plant_1_Weather_Sensor_Data.csv")
generation = pd.read_csv(DATASET / "Plant_1_Generation_Data.csv")

print("Weather shape:", weather.shape)
print("Generation shape:", generation.shape)

# Convert dates
weather["DATE_TIME"] = pd.to_datetime(weather["DATE_TIME"], format="%Y-%m-%d %H:%M:%S")
generation["DATE_TIME"] = pd.to_datetime(generation["DATE_TIME"], format="%d-%m-%Y %H:%M")

# Aggregate generation by timestamp
generation_agg = generation.groupby("DATE_TIME").agg({
    "DC_POWER": "sum",
    "AC_POWER": "sum"
}).reset_index()

# Merge datasets
merged_data = pd.merge(weather, generation_agg, on="DATE_TIME", how="inner")
merged_data = merged_data.sort_values("DATE_TIME").reset_index(drop=True)

print("Merged data shape:", merged_data.shape)

# Daily summary
daily_data = merged_data.copy()
daily_data["DATE"] = daily_data["DATE_TIME"].dt.strftime("%Y-%m-%d")

daily_summary = daily_data.groupby("DATE").agg({
    "AC_POWER": "mean",
    "DC_POWER": "mean",
    "IRRADIATION": "mean"
}).reset_index()

daily_summary.to_json(BACKEND / "daily_summary.json", orient="records", indent=4)

# Hourly summary
hourly_data = merged_data.copy()
hourly_data["HOUR"] = hourly_data["DATE_TIME"].dt.hour

hourly_summary = hourly_data.groupby("HOUR").agg({
    "IRRADIATION": "mean",
    "AC_POWER": "mean",
    "DC_POWER": "mean"
}).reset_index()

hourly_summary.to_json(BACKEND / "hourly_summary.json", orient="records", indent=4)

# Temperature impact summary
temperature_data = merged_data.copy()
temperature_data["TEMPERATURE_RANGE"] = pd.cut(
    temperature_data["MODULE_TEMPERATURE"],
    bins=[-np.inf, 20, 25, 30, 35, 40, 45, np.inf],
    labels=["Below 20", "20-25", "25-30", "30-35", "35-40", "40-45", "Above 45"]
)

temperature_summary = temperature_data.groupby("TEMPERATURE_RANGE", observed=False).agg({
    "AC_POWER": "mean",
    "DC_POWER": "mean",
    "IRRADIATION": "mean",
    "MODULE_TEMPERATURE": "mean"
}).reset_index()

temperature_summary = temperature_summary.dropna(subset=["MODULE_TEMPERATURE"])
temperature_summary.to_json(BACKEND / "temperature_summary.json", orient="records", indent=4)

# Dataset statistics
columns = ["IRRADIATION", "AMBIENT_TEMPERATURE", "MODULE_TEMPERATURE", "AC_POWER", "DC_POWER"]
statistics = merged_data[columns].describe().replace({np.nan: None}).to_dict()

dataset_summary = {
    "total_records": int(len(merged_data)),
    "total_days": int(daily_summary.shape[0]),
    "date_from": str(merged_data["DATE_TIME"].min()),
    "date_to": str(merged_data["DATE_TIME"].max()),
    "statistics": statistics
}

with open(BACKEND / "dataset_summary.json", "w") as file:
    json.dump(dataset_summary, file, indent=4)

print("Dataset summaries saved successfully!")

# Model data
model_data = merged_data[
    ["IRRADIATION", "AMBIENT_TEMPERATURE", "MODULE_TEMPERATURE", "AC_POWER", "DC_POWER"]
]

X = model_data[["IRRADIATION", "AMBIENT_TEMPERATURE", "MODULE_TEMPERATURE"]]
y_ac = model_data["AC_POWER"]
y_dc = model_data["DC_POWER"]

# Train/test split
X_train_ac, X_test_ac, y_train_ac, y_test_ac = train_test_split(
    X, y_ac, test_size=0.2, random_state=42
)

X_train_dc, X_test_dc, y_train_dc, y_test_dc = train_test_split(
    X, y_dc, test_size=0.2, random_state=42
)

# Train models
ac_model = RandomForestRegressor(n_estimators=100, random_state=42)
dc_model = RandomForestRegressor(n_estimators=100, random_state=42)

ac_model.fit(X_train_ac, y_train_ac)
dc_model.fit(X_train_dc, y_train_dc)

# Evaluate models
ac_predictions = ac_model.predict(X_test_ac)
dc_predictions = dc_model.predict(X_test_dc)

metrics = {
    "AC": {
        "MAE": float(mean_absolute_error(y_test_ac, ac_predictions)),
        "RMSE": float(np.sqrt(mean_squared_error(y_test_ac, ac_predictions))),
        "R2": float(r2_score(y_test_ac, ac_predictions))
    },
    "DC": {
        "MAE": float(mean_absolute_error(y_test_dc, dc_predictions)),
        "RMSE": float(np.sqrt(mean_squared_error(y_test_dc, dc_predictions))),
        "R2": float(r2_score(y_test_dc, dc_predictions))
    }
}

with open(BACKEND / "model_metrics.json", "w") as file:
    json.dump(metrics, file, indent=4)

# Save models
joblib.dump(ac_model, MODELS / "ac_model.pkl")
joblib.dump(dc_model, MODELS / "dc_model.pkl")

print("AC model MAE:", metrics["AC"]["MAE"])
print("AC model RMSE:", metrics["AC"]["RMSE"])
print("AC model R2:", metrics["AC"]["R2"])

print("DC model MAE:", metrics["DC"]["MAE"])
print("DC model RMSE:", metrics["DC"]["RMSE"])
print("DC model R2:", metrics["DC"]["R2"])

print("Models saved successfully!")
print("All dataset summaries generated successfully!")
