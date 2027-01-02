
import joblib
import pandas as pd
import numpy as np
import shap
import math

from pathlib import Path

MODEL_PATH = (
    Path(__file__).resolve().parent
    / 'BEACON_LogisticRegression.pkl'
)

# Load only your trusted trained model.
bundle = joblib.load(MODEL_PATH)

model = bundle['model']
features = bundle['feature_names']
background = bundle['shap_background']

risk_names = {
    0: 'Low',
    1: 'Medium',
    2: 'High'
}


def validate_student(student_data):

    if set(student_data.keys()) != set(features):
        raise ValueError(
            f"Required features: {features}"
        )

    limits = {
        'Previous_CGPA': (0, 10),
        'Attendance': (0, 100),
        'Internal_Marks': (0, 100)
    }

    cleaned = {}

    for feature in features:

        raw_value = student_data[feature]

        if isinstance(raw_value, (bool, np.bool_)):
            raise ValueError(f"Invalid value for {feature}")

        try:
            value = float(raw_value)
        except (TypeError, ValueError):
            raise ValueError(f"Invalid value for {feature}")

        if not math.isfinite(value):
            raise ValueError(
                f"Invalid value for {feature}"
            )

        if feature in limits:

            minimum, maximum = limits[feature]

            if not minimum <= value <= maximum:
                raise ValueError(
                    f"{feature} must be between "
                    f"{minimum} and {maximum}"
                )

        if feature == 'Backlogs':

            if value < 0 or not value.is_integer():
                raise ValueError(
                    "Backlogs must be a non-negative integer"
                )

        cleaned[feature] = value

    return pd.DataFrame(
        [cleaned],
        columns=features
    )


def predict_probability(data):

    data = pd.DataFrame(
        np.asarray(data),
        columns=features
    )

    return model.predict_proba(data)


explainer = shap.Explainer(
    predict_probability,
    background,
    algorithm='exact',
    output_names=[
        risk_names[int(c)]
        for c in model.classes_
    ]
)


def predict_student_risk(student_data):

    student_df = validate_student(student_data)

    prediction = int(
        model.predict(student_df)[0]
    )

    probabilities = model.predict_proba(
        student_df
    )[0]

    student_shap = explainer(student_df)

    class_index = np.where(
        model.classes_ == prediction
    )[0][0]

    contributions = student_shap.values[
        0, :, class_index
    ]

    shap_results = []

    for feature, value, contribution in zip(
        features,
        student_df.iloc[0].values,
        contributions
    ):

        shap_results.append({
            'feature': feature,
            'student_value': float(value),
            'shap_contribution': float(contribution)
        })

    shap_results.sort(
        key=lambda x: abs(x['shap_contribution']),
        reverse=True
    )

    return {
        'predicted_risk': risk_names[prediction],

        'probabilities': {
            risk_names[int(label)]: float(score)
            for label, score in zip(
                model.classes_, probabilities
            )
        },

        'shap_explanation': shap_results,

        'main_contributing_factor':
            shap_results[0]['feature']
    }
