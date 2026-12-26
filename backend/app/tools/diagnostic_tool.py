from uuid import uuid4


class DiagnosticTool:

    def __init__(self):
        self.diagnostics = {}

    def create_test_task(
        self,
        patient_id: str,
        test_name: str,
        due_date: str = None
    ):
        task_id = str(uuid4())

        task = {
            "task_id": task_id,
            "patient_id": patient_id,
            "test_name": test_name,
            "due_date": due_date,
            "status": "pending",
            "simulation": True
        }

        self.diagnostics[task_id] = task

        return task

    def get_patient_tests(self, patient_id: str):
        tasks = [
            task for task in self.diagnostics.values()
            if task["patient_id"] == patient_id
        ]

        return {
            "patient_id": patient_id,
            "total_tests": len(tasks),
            "tests": tasks,
            "simulation": True
        }

    def update_test_status(self, task_id: str, status: str):
        allowed_statuses = ["pending", "scheduled", "completed"]

        if status not in allowed_statuses:
            raise ValueError("Invalid diagnostic status.")

        if task_id not in self.diagnostics:
            raise ValueError("Diagnostic task not found.")

        self.diagnostics[task_id]["status"] = status

        return self.diagnostics[task_id]