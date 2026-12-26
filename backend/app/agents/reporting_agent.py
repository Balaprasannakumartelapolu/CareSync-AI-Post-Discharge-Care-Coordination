
from datetime import datetime, date


class ReportingAgent:

    def generate_report(
        self,
        patient_id: str,
        care_tasks: list,
        appointments: list = None,
        diagnostics: list = None,
        reminders: list = None
    ):
        appointments = appointments or []
        diagnostics = diagnostics or []
        reminders = reminders or []

        # -----------------------------------------
        # CARE TASK SUMMARY
        # -----------------------------------------

        completed_tasks = [
            task for task in care_tasks
            if task.get("status") == "completed"
        ]

        pending_tasks = [
            task for task in care_tasks
            if task.get("status") != "completed"
        ]

        total_tasks = len(care_tasks)

        completion_rate = (
            round(len(completed_tasks) / total_tasks * 100, 2)
            if total_tasks else 0
        )

        # -----------------------------------------
        # REMINDER STATUS ANALYSIS
        # -----------------------------------------

        today = date.today()

        pending_reminders = [
            reminder for reminder in reminders
            if reminder.get("status") == "pending"
        ]

        overdue_reminders = []

        for reminder in pending_reminders:
            due_date = reminder.get("due_date")

            if not due_date:
                continue

            try:
                due = datetime.strptime(
                    due_date,
                    "%Y-%m-%d"
                ).date()

                if due < today:
                    overdue_reminders.append({
                        **reminder,
                        "overdue": True,
                        "requires_human_review": True
                    })

            except (ValueError, TypeError):
                continue

        # -----------------------------------------
        # GENERATE REPORT
        # -----------------------------------------

        return {
            "patient_id": patient_id,

            "summary": {
                "total_care_tasks": total_tasks,
                "completed_tasks": len(completed_tasks),
                "pending_tasks": len(pending_tasks),
                "completion_rate": completion_rate,
                "appointments_tracked": len(appointments),
                "diagnostics_tracked": len(diagnostics),
                "pending_reminders": len(pending_reminders),
                "overdue_reminders": len(overdue_reminders)
            },

            "completed_tasks": completed_tasks,
            "pending_tasks": pending_tasks,

            "appointments": appointments,
            "diagnostics": diagnostics,

            "pending_reminders": pending_reminders,
            "overdue_reminders": overdue_reminders,

            "requires_human_review": True
        }
