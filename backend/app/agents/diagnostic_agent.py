from app.tools.diagnostic_tool import DiagnosticTool


class DiagnosticAgent:

    def __init__(self):
        self.tool = DiagnosticTool()

    def track_test(
        self,
        patient_id: str,
        test_name: str,
        due_date: str = None
    ):
        return self.tool.create_test_task(
            patient_id=patient_id,
            test_name=test_name,
            due_date=due_date
        )

    def get_pending_tests(self, patient_id: str):
        result = self.tool.get_patient_tests(patient_id)

        pending = [
            test for test in result["tests"]
            if test["status"] != "completed"
        ]

        return {
            "patient_id": patient_id,
            "pending_tests": pending,
            "pending_count": len(pending),
            "simulation": True
        }

    def update_status(self, task_id: str, status: str):
        return self.tool.update_test_status(task_id, status)