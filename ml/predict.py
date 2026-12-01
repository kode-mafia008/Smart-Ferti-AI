import pandas as pd
import joblib

from pathlib import Path


# ---------------------------------------
# Project paths
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "fertiai_model.pkl"


# ---------------------------------------
# Expected input features
# ---------------------------------------

NUMERICAL_FEATURES = [
    "Temperature",
    "Humidity",
    "Moisture",
    "Nitrogen",
    "Potassium",
    "Phosphorous"
]

CATEGORICAL_FEATURES = [
    "Soil Type",
    "Crop Type"
]

FEATURE_COLUMNS = (
    NUMERICAL_FEATURES + CATEGORICAL_FEATURES
)


# ---------------------------------------
# Load trained model
# ---------------------------------------

def load_model():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Trained model not found. Run train.py first."
        )

    model_data = joblib.load(MODEL_PATH)

    model = model_data["model"]
    model_name = model_data["model_name"]

    print(f"Loaded ML model: {model_name}")

    return model


# ---------------------------------------
# Validate user input
# ---------------------------------------

def validate_input(input_data):

    if not isinstance(input_data, dict):
        raise ValueError("Input must be a dictionary.")

    missing_features = [
        feature
        for feature in FEATURE_COLUMNS
        if feature not in input_data
    ]

    if missing_features:
        raise ValueError(
            "Missing features: "
            + ", ".join(missing_features)
        )

    cleaned_data = {}

    for feature in NUMERICAL_FEATURES:

        try:
            value = float(input_data[feature])
        except (ValueError, TypeError):
            raise ValueError(
                f"{feature} must be a valid number."
            )

        if not pd.notna(value) or abs(value) == float("inf"):
            raise ValueError(
                f"{feature} must be a finite number."
            )

        cleaned_data[feature] = value

    for feature in CATEGORICAL_FEATURES:

        value = str(input_data[feature]).strip()

        if not value:
            raise ValueError(
                f"{feature} cannot be empty."
            )

        cleaned_data[feature] = value

    return cleaned_data


# ---------------------------------------
# Predict fertilizer
# ---------------------------------------

def predict_fertilizer(input_data):

    model = load_model()

    cleaned_data = validate_input(input_data)

    input_df = pd.DataFrame(
        [cleaned_data],
        columns=FEATURE_COLUMNS
    )

    prediction = model.predict(input_df)[0]

    result = {
        "success": True,
        "recommended_fertilizer": str(prediction)
    }

    return result


# ---------------------------------------
# Manual prediction testing
# ---------------------------------------

def main():

    print("\n" + "=" * 45)
    print("FERTIAI - FERTILIZER PREDICTION")
    print("=" * 45)

    try:

        input_data = {}

        print("\nEnter agricultural parameters:\n")

        for feature in NUMERICAL_FEATURES:

            input_data[feature] = float(
                input(f"{feature}: ")
            )

        for feature in CATEGORICAL_FEATURES:

            input_data[feature] = input(
                f"{feature}: "
            )

        result = predict_fertilizer(input_data)

        print("\n" + "=" * 45)
        print("FERTILIZER RECOMMENDATION")
        print("=" * 45)

        print(
            "Recommended Fertilizer:",
            result["recommended_fertilizer"]
        )

        print("\nPrediction completed successfully!")

    except (ValueError, FileNotFoundError) as error:

        print("\nError:", error)

    except Exception as error:

        print("\nUnexpected error:", error)


# ---------------------------------------
# Execute program
# ---------------------------------------

if __name__ == "__main__":

    main()