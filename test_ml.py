
from beacon_ml import predict_student_risk

student = {
    "Previous_CGPA": 5.2,
    "Attendance": 55.0,
    "Assignment_Completion": 45.0,
    "Internal_Marks": 30.0,
    "Backlogs": 4
}

result = predict_student_risk(student)

assert result["predicted_risk"] == "High"

assert len(result["shap_explanation"]) == 5

assert abs(
    sum(result["probabilities"].values()) - 1
) < 1e-6

print("ML prediction and SHAP tests passed!")

print(result)
