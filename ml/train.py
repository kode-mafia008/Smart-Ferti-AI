import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)


# ---------------------------------------
# Project paths
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "dataset" / "cleaned_fertilizer.csv"

MODEL_PATH = BASE_DIR / "fertiai_model.pkl"


# ---------------------------------------
# Load processed dataset
# ---------------------------------------

def load_dataset():

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            "Cleaned dataset not found. Run preprocessing.py first."
        )

    df = pd.read_csv(DATASET_PATH)

    print("\nDataset loaded successfully.")
    print("Dataset shape:", df.shape)

    return df


# ---------------------------------------
# Prepare features and target
# ---------------------------------------

def prepare_data(df):

    target_column = "Fertilizer Name"

    X = df.drop(columns=[target_column])
    y = df[target_column].astype(str)

    print("\nInput features:")
    print(X.columns.tolist())

    print("\nTarget classes:")
    print(y.unique())

    return X, y


# ---------------------------------------
# Build preprocessing pipeline
# ---------------------------------------

def create_preprocessor(X):

    numerical_features = X.select_dtypes(
        include=["int64", "float64"]
    ).columns.tolist()

    categorical_features = X.select_dtypes(
        include=["object", "string"]
    ).columns.tolist()

    numerical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median"))
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    preprocessor = ColumnTransformer([
        ("numerical", numerical_pipeline, numerical_features),
        ("categorical", categorical_pipeline, categorical_features)
    ])

    return preprocessor


# ---------------------------------------
# Train and evaluate models
# ---------------------------------------

def train_models(X_train, X_test, y_train, y_test, preprocessor):

    models = {
        "Decision Tree": DecisionTreeClassifier(
            random_state=42,
            class_weight="balanced"
        ),

        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            random_state=42,
            class_weight="balanced"
        )
    }

    results = {}

    trained_models = {}

    for name, algorithm in models.items():

        print("\n" + "=" * 45)
        print("Training:", name)
        print("=" * 45)

        model = Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", algorithm)
        ])

        model.fit(X_train, y_train)

        predictions = model.predict(X_test)

        accuracy = accuracy_score(y_test, predictions)

        results[name] = accuracy

        trained_models[name] = model

        print(f"\nAccuracy: {accuracy:.4f}")

        print("\nClassification Report:")
        print(
            classification_report(
                y_test,
                predictions,
                zero_division=0
            )
        )

    return results, trained_models


# ---------------------------------------
# Select best model
# ---------------------------------------

def select_best_model(results, trained_models):

    best_model_name = max(
        results,
        key=results.get
    )

    best_model = trained_models[best_model_name]

    print("\n" + "=" * 45)
    print("MODEL COMPARISON")
    print("=" * 45)

    for name, accuracy in results.items():

        print(f"{name}: {accuracy * 100:.2f}%")

    print("\nBest model:", best_model_name)

    print(
        "Best accuracy:",
        f"{results[best_model_name] * 100:.2f}%"
    )

    return best_model, best_model_name


# ---------------------------------------
# Save trained model
# ---------------------------------------

def save_model(model, model_name):

    model_data = {
        "model": model,
        "model_name": model_name
    }

    joblib.dump(model_data, MODEL_PATH)

    print("\nModel saved successfully.")
    print("Location:", MODEL_PATH)


# ---------------------------------------
# Main training function
# ---------------------------------------

def main():

    print("=" * 45)
    print("FERTIAI - MACHINE LEARNING TRAINING")
    print("=" * 45)

    df = load_dataset()

    X, y = prepare_data(df)

    class_counts = y.value_counts()

    if len(class_counts) < 2:
        raise ValueError(
            "At least two fertilizer classes are required."
        )

    # Stratified splitting requires enough records per class.
    if class_counts.min() < 2:
        raise ValueError(
            "Some fertilizer classes have fewer than two records. "
            "More data or a different validation strategy is required."
        )

    # Reserve a test set while keeping class proportions.
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    print("\nTraining records:", len(X_train))
    print("Testing records:", len(X_test))

    preprocessor = create_preprocessor(X)

    results, trained_models = train_models(
        X_train,
        X_test,
        y_train,
        y_test,
        preprocessor
    )

    best_model, best_model_name = select_best_model(
        results,
        trained_models
    )

    save_model(best_model, best_model_name)

    print("\nTraining completed successfully!")


# ---------------------------------------
# Execute program
# ---------------------------------------

if __name__ == "__main__":

    main()
