
# BEACON - Machine Learning Module

## Selected Model

- Algorithm: Logistic Regression
- Explainable AI: SHAP
- Risk Classes: Low, Medium, High
- SMOTE: Not applied

## Final Test Performance

| Metric | Score |
|---|---|
| Accuracy | 77.00% |
| Precision (Macro) | 77.35% |
| Recall (Macro) | 76.71% |
| F1-score (Macro) | 77.00% |
| High-risk Precision | 82.98% |
| High-risk Recall | 78.00% |

## Required Input Features

- Previous_CGPA: 0-10
- Attendance: 0-100%
- Assignment_Completion: 0-100%
- Internal_Marks: 0-100
- Backlogs: Non-negative integer

## Installation

Install dependencies:

    pip install -r requirements_ml.txt

## Test the ML Module

    python test_ml.py

## Backend Integration

Import the prediction function:

    from ml.beacon_ml import predict_student_risk

Pass student information:

    result = predict_student_risk(student_data)

## Output

- Predicted risk category
- Class scores
- SHAP feature contributions
- Main contributing factor

## Files

- beacon_ml.py: ML prediction and SHAP functions
- BEACON_LogisticRegression.pkl: Trained model bundle
- requirements_ml.txt: Python dependencies
- test_ml.py: Module testing
- example_input.json: Sample student input

## Limitations

The model was evaluated on Result_Risk labels.
The dataset's historical authenticity and actual
dropout-risk meaning require verification.

Assignment completion is not assignment marks.
Keep input definitions consistent with training.

Predictions should assist faculty judgement,
not replace it.
