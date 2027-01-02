
from beacon_ml import predict_student_risk
import math
import json

student = {
    'Previous_CGPA': 5.2,
    'Attendance': 55,
    'Internal_Marks': 30,
    'Backlogs': 4
}

result = predict_student_risk(student)

assert result['predicted_risk'] == 'High'

assert math.isclose(
    sum(result['probabilities'].values()),
    1.0,
    abs_tol=1e-6
)

assert len(result['shap_explanation']) == 4

assert {
    item['feature']
    for item in result['shap_explanation']
} == set(student.keys())

# Invalid input tests

invalid_inputs = [
    {**student, 'Attendance': 120},
    {**student, 'Previous_CGPA': 15},
    {**student, 'Backlogs': -2},
    {**student, 'Internal_Marks': 110}
]

for invalid_student in invalid_inputs:

    try:
        predict_student_risk(invalid_student)
    except ValueError:
        continue

    raise AssertionError(
        "Invalid input was not rejected"
    )

print("ML prediction and SHAP tests passed!")

print(json.dumps(result, indent=4))
