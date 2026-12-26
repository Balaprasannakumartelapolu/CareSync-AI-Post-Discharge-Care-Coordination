from datetime import datetime, date
from uuid import uuid4


class ReminderTool:

    def __init__(self):
        self.reminders = {}

    def create_reminder(
        self,
        patient_id: str,
        task_title: str,
        due_date: str,
        message: str
    ):
        reminder_id = str(uuid4())

        reminder = {
            "reminder_id": reminder_id,
            "patient_id": patient_id,
            "task_title": task_title,
            "due_date": due_date,
            "message": message,
            "status": "pending",
            "simulation": True
        }

        self.reminders[reminder_id] = reminder

        return reminder

    def get_patient_reminders(self, patient_id: str):
        reminders = [
            reminder
            for reminder in self.reminders.values()
            if reminder["patient_id"] == patient_id
        ]

        return {
            "patient_id": patient_id,
            "total_reminders": len(reminders),
            "reminders": reminders,
            "simulation": True
        }

    def get_overdue_reminders(self, patient_id: str):
        today = date.today()
        overdue = []

        for reminder in self.reminders.values():
            if reminder["patient_id"] != patient_id:
                continue

            if reminder["status"] != "pending":
                continue

            try:
                due = datetime.strptime(
                    reminder["due_date"], "%Y-%m-%d"
                ).date()

                if due < today:
                    overdue.append(reminder)

            except (ValueError, TypeError):
                continue

        return {
            "patient_id": patient_id,
            "overdue_count": len(overdue),
            "overdue_reminders": overdue,
            "simulation": True
        }

    def complete_reminder(self, reminder_id: str):
        if reminder_id not in self.reminders:
            raise ValueError("Reminder not found.")

        self.reminders[reminder_id]["status"] = "completed"

        return self.reminders[reminder_id]