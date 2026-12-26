from app.tools.reminder_tool import ReminderTool


class ReminderAgent:

    def __init__(self):
        self.tool = ReminderTool()

    def create_followup(
        self,
        patient_id: str,
        task_title: str,
        due_date: str,
        message: str
    ):
        return self.tool.create_reminder(
            patient_id=patient_id,
            task_title=task_title,
            due_date=due_date,
            message=message
        )

    def monitor_patient(self, patient_id: str):
        result = self.tool.get_patient_reminders(patient_id)

        overdue_result = self.tool.get_overdue_reminders(
            patient_id
        )

        return {
            "patient_id": patient_id,
            "total_reminders": result["total_reminders"],
            "overdue_count": overdue_result["overdue_count"],
            "reminders": result["reminders"],
            "escalations": [
                {
                    "reminder_id": reminder["reminder_id"],
                    "task_title": reminder["task_title"],
                    "message": "Follow-up task is overdue.",
                    "requires_human_review": True
                }
                for reminder in overdue_result["overdue_reminders"]
            ],
            "simulation": True
        }

    def complete_followup(self, reminder_id: str):
        return self.tool.complete_reminder(reminder_id)