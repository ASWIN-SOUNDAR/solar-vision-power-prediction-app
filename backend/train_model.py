import pandas as pd

# Load datasets
weather = pd.read_csv("backend/dataset/Plant_1_Weather_Sensor_Data.csv")
generation = pd.read_csv("backend/dataset/Plant_1_Generation_Data.csv")

# Display dataset information
print("WEATHER DATASET")
print(weather.head())
print(weather.shape)

print("\nGENERATION DATASET")
print(generation.head())
print(generation.shape)


# Check missing values
print("\nWEATHER MISSING VALUES")
print(weather.isnull().sum())

print("\nGENERATION MISSING VALUES")
print(generation.isnull().sum())

# Check duplicate rows
print("\nWEATHER DUPLICATES:", weather.duplicated().sum())
print("GENERATION DUPLICATES:", generation.duplicated().sum())



# Convert date columns
weather['DATE_TIME'] = pd.to_datetime(
    weather['DATE_TIME'],
    format='%Y-%m-%d %H:%M:%S'
)

generation['DATE_TIME'] = pd.to_datetime(
    generation['DATE_TIME'],
    format='%d-%m-%Y %H:%M'
)

# Verify conversion
print("\nWEATHER DATE FORMAT:")
print(weather['DATE_TIME'].dtype)

print("\nGENERATION DATE FORMAT:")
print(generation['DATE_TIME'].dtype)


# Aggregate generation data by timestamp
generation_agg = generation.groupby('DATE_TIME').agg({
    'DC_POWER': 'sum',
    'AC_POWER': 'sum'
}).reset_index()

print("\nAGGREGATED GENERATION DATA:")
print(generation_agg.head())

print("\nAGGREGATED SHAPE:")
print(generation_agg.shape)



# Check duplicate timestamps in weather data
print("\nWEATHER TIMESTAMP DUPLICATES:")
print(weather['DATE_TIME'].duplicated().sum())

# Merge weather and generation datasets
merged_data = pd.merge(
    weather,
    generation_agg,
    on='DATE_TIME',
    how='inner'
)

print("\nMERGED DATA:")
print(merged_data.head())

print("\nMERGED DATA SHAPE:")
print(merged_data.shape)


# Daily average AC and DC power
merged_data['DATE_TIME'] = pd.to_datetime(merged_data['DATE_TIME'])

daily_data = merged_data.copy()
daily_data['DATE'] = daily_data['DATE_TIME'].dt.date

daily_summary = daily_data.groupby('DATE').agg({
    'AC_POWER': 'mean',
    'DC_POWER': 'mean'
}).reset_index()

print("\nDAILY POWER GENERATION:")
print(daily_summary.head(7))

import json

daily_summary['DATE'] = daily_summary['DATE'].astype(str)

daily_summary.to_json(
    'backend/daily_summary.json',
    orient='records',
    indent=4
)

print("Daily summary saved successfully!")

# Check actual data ranges
print("\nIRRADIATION, AC POWER AND DC POWER STATISTICS:")
print(merged_data[['IRRADIATION', 'AC_POWER', 'DC_POWER']].describe())


# Select required columns
model_data = merged_data[
    [
        'IRRADIATION',
        'AMBIENT_TEMPERATURE',
        'MODULE_TEMPERATURE',
        'AC_POWER',
        'DC_POWER'
    ]
]

print("\nMODEL DATA:")
print(model_data.head())

print("\nMODEL DATA SHAPE:")
print(model_data.shape)


# Input features
X = model_data[
    [
        'IRRADIATION',
        'AMBIENT_TEMPERATURE',
        'MODULE_TEMPERATURE'
    ]
]

# Output targets
y_ac = model_data['AC_POWER']
y_dc = model_data['DC_POWER']

print("\nINPUT FEATURES:")
print(X.head())

print("\nAC POWER TARGET:")
print(y_ac.head())

print("\nDC POWER TARGET:")
print(y_dc.head())


from sklearn.model_selection import train_test_split

# Split data for AC Power
X_train_ac, X_test_ac, y_train_ac, y_test_ac = train_test_split(
    X, y_ac, test_size=0.2, random_state=42
)

# Split data for DC Power
X_train_dc, X_test_dc, y_train_dc, y_test_dc = train_test_split(
    X, y_dc, test_size=0.2, random_state=42
)

print("\nAC POWER DATA:")
print("Training samples:", len(X_train_ac))
print("Testing samples:", len(X_test_ac))

print("\nDC POWER DATA:")
print("Training samples:", len(X_train_dc))
print("Testing samples:", len(X_test_dc))


from sklearn.ensemble import RandomForestRegressor

# Train AC Power Model
ac_model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

ac_model.fit(X_train_ac, y_train_ac)

# Train DC Power Model
dc_model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

dc_model.fit(X_train_dc, y_train_dc)

print("\nAC Power Model Training Completed!")
print("DC Power Model Training Completed!")


from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

# AC Model Evaluation
ac_predictions = ac_model.predict(X_test_ac)

ac_mae = mean_absolute_error(y_test_ac, ac_predictions)
ac_rmse = np.sqrt(mean_squared_error(y_test_ac, ac_predictions))
ac_r2 = r2_score(y_test_ac, ac_predictions)

# DC Model Evaluation
dc_predictions = dc_model.predict(X_test_dc)

dc_mae = mean_absolute_error(y_test_dc, dc_predictions)
dc_rmse = np.sqrt(mean_squared_error(y_test_dc, dc_predictions))
dc_r2 = r2_score(y_test_dc, dc_predictions)

print("\nAC MODEL PERFORMANCE")
print("MAE:", ac_mae)
print("RMSE:", ac_rmse)
print("R2 Score:", ac_r2)

print("\nDC MODEL PERFORMANCE")
print("MAE:", dc_mae)
print("RMSE:", dc_rmse)
print("R2 Score:", dc_r2)


import joblib
import os

# Create models folder
os.makedirs("backend/models", exist_ok=True)

# Save trained models
joblib.dump(ac_model, "backend/models/ac_model.pkl")
joblib.dump(dc_model, "backend/models/dc_model.pkl")

print("\nModels saved successfully!")