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