from flask import Flask, request, jsonify
from flask_cors import CORS

from predict import load_model, validate_input

import pandas as pd


# ---------------------------------------
# Initialize Flask application
# ---------------------------------------

app = Flask(__name__)

CORS(app)


# ---------------------------------------
# Load trained ML model
# ---------------------------------------

try:
    model = load_model()

    print("\nFertiAI ML model loaded successfully.")

except Exception as error:

    print("\nFailed to load ML model:", error)

    raise SystemExit(1)


# ---------------------------------------
# Home API
# ---------------------------------------

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "Welcome to FertiAI Machine Learning API",
        "status": "Running"
    })


# ---------------------------------------
# Health check API
# ---------------------------------------

@app.route("/health", methods=["GET"])
def health():

    return jsonify({
        "success": True,
        "message": "FertiAI ML API is healthy",
        "model_loaded": True
    })


# ---------------------------------------
# Fertilizer prediction API
# ---------------------------------------

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # Receive JSON data
        input_data = request.get_json(silent=True)

        if not isinstance(input_data, dict):

            return jsonify({
                "success": False,
                "error": "Request must contain valid JSON data."
            }), 400

        # Validate input parameters
        cleaned_data = validate_input(input_data)

        # Convert input into DataFrame
        input_df = pd.DataFrame([cleaned_data])

        # Generate fertilizer prediction
        prediction = model.predict(input_df)[0]

        # Return prediction result
        return jsonify({

            "success": True,

            "recommended_fertilizer": str(prediction),

            "message": "Fertilizer recommendation generated successfully."

        }), 200

    except ValueError as error:

        return jsonify({

            "success": False,

            "error": str(error)

        }), 400

    except Exception as error:

        app.logger.exception("Prediction failed")

        return jsonify({

            "success": False,

            "error": "Unable to generate fertilizer recommendation."

        }), 500


# ---------------------------------------
# Run Flask server
# ---------------------------------------

if __name__ == "__main__":

    print("\n" + "=" * 45)
    print("FERTIAI MACHINE LEARNING SERVER")
    print("=" * 45)

    print("\nServer URL: http://127.0.0.1:5001")

    app.run(
        host="127.0.0.1",
        port=5001,
        debug=False
    )