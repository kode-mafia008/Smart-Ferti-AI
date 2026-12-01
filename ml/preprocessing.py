# pyright: reportMissingModuleSource=false
import pandas as pd
from pathlib import Path


# ---------------------------------------
# Project paths
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "dataset" / "fertilizer.csv"

OUTPUT_PATH = BASE_DIR / "dataset" / "cleaned_fertilizer.csv"


# ---------------------------------------
# Expected dataset columns
# ---------------------------------------

REQUIRED_COLUMNS = [
    "Temperature",
    "Humidity",
    "Moisture",
    "Soil Type",
    "Crop Type",
    "Nitrogen",
    "Potassium",
    "Phosphorous",
    "Fertilizer Name"
]


# ---------------------------------------
# Column name normalization
# ---------------------------------------

COLUMN_MAPPING = {
    "temparature": "Temperature",
    "temperature": "Temperature",
    "humidity": "Humidity",
    "moisture": "Moisture",
    "soil type": "Soil Type",
    "crop type": "Crop Type",
    "nitrogen": "Nitrogen",
    "potassium": "Potassium",
    "phosphorous": "Phosphorous",
    "phosphorus": "Phosphorous",
    "fertilizer name": "Fertilizer Name"
}


# ---------------------------------------
# Load dataset
# ---------------------------------------

def load_dataset():

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    df = pd.read_csv(DATASET_PATH, encoding="utf-8-sig")

    print("\nDataset loaded successfully.")
    print("Original shape:", df.shape)

    return df


# ---------------------------------------
# Clean column names
# ---------------------------------------

def clean_column_names(df):

    df.columns = (
        df.columns
        .str.strip()
        .str.lower()
        .str.replace("_", " ", regex=False)
    )

    df = df.rename(columns=COLUMN_MAPPING)

    return df


# ---------------------------------------
# Validate dataset columns
# ---------------------------------------

def validate_columns(df):

    missing_columns = [
        column
        for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            "Missing required columns: "
            + ", ".join(missing_columns)
        )

    print("\nAll required columns are available.")


# ---------------------------------------
# Handle missing values
# ---------------------------------------

def handle_missing_values(df):

    print("\nMissing values before cleaning:")
    print(df.isnull().sum())

    # Remove rows without a target value.
    df = df.dropna(subset=["Fertilizer Name"])

    numerical_columns = [
        "Temperature",
        "Humidity",
        "Moisture",
        "Nitrogen",
        "Potassium",
        "Phosphorous"
    ]

    categorical_columns = [
        "Soil Type",
        "Crop Type"
    ]

    # Fill numerical missing values with median.
    for column in numerical_columns:

        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

        df[column] = df[column].fillna(
            df[column].median()
        )

    # Fill categorical missing values with mode.
    for column in categorical_columns:

        df[column] = df[column].astype("string").str.strip()

        mode_values = df[column].mode()

        if not mode_values.empty:
            df[column] = df[column].fillna(
                mode_values.iloc[0]
            )

    # Remove rows that still contain missing values.
    df = df.dropna()

    return df


# ---------------------------------------
# Remove duplicate records
# ---------------------------------------

def remove_duplicates(df):

    before = len(df)

    df = df.drop_duplicates()

    removed = before - len(df)

    print(f"\nDuplicate records removed: {removed}")

    return df


# ---------------------------------------
# Validate numerical values
# ---------------------------------------

def validate_numerical_values(df):

    numerical_columns = [
        "Temperature",
        "Humidity",
        "Moisture",
        "Nitrogen",
        "Potassium",
        "Phosphorous"
    ]

    for column in numerical_columns:

        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError(
                f"{column} contains invalid numerical data."
            )

        if not df[column].map(
            lambda value: pd.notna(value) and value != float("inf")
            and value != float("-inf")
        ).all():

            raise ValueError(
                f"{column} contains invalid numerical values."
            )

    print("\nNumerical values validated successfully.")


# ---------------------------------------
# Save processed dataset
# ---------------------------------------

def save_dataset(df):

    df.to_csv(OUTPUT_PATH, index=False)

    print("\nProcessed dataset saved successfully.")
    print("Output:", OUTPUT_PATH)


# ---------------------------------------
# Main preprocessing function
# ---------------------------------------

def preprocess_dataset():

    print("=" * 45)
    print("FERTIAI - DATA PREPROCESSING")
    print("=" * 45)

    df = load_dataset()

    df = clean_column_names(df)

    validate_columns(df)

    df = handle_missing_values(df)

    df = remove_duplicates(df)

    validate_numerical_values(df)

    save_dataset(df)

    print("\nFinal dataset information:")
    print("Total records:", len(df))
    print("Total columns:", len(df.columns))

    print("\nFinal column names:")
    print(df.columns.tolist())

    print("\nPreprocessing completed successfully!")


# ---------------------------------------
# Execute program
# ---------------------------------------

if __name__ == "__main__":

    preprocess_dataset()
