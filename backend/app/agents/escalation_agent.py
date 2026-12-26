
from datetime import date, datetime


class EscalationAgent:
    """
    Identifies overdue and high-priority care tasks.
    Creates escalation recommendations for human review.
    """

    def analyze_tasks(self, tasks, department_name=None):
        today = date.today()

        escalations = []

        for task in tasks:
            if hasattr(task, "status"):
                title = task.title
                status = task.status
                priority = task.priority
                due_date = task.due_date
                task_id = task.id
            else:
                title = task.get("title", "Untitled task")
                status = task.get("status", "pending")
                priority = task.get("priority", "medium")
                due_date = task.get("due_date")
                task_id = task.get("id")

            if status in ("completed", "cancelled"):
                continue

            reason = None
            severity = "medium"

            if due_date:
                try:
                    parsed_date = datetime.strptime(
                        due_date[:10], "%Y-%m-%d"
                    ).date()

                    if parsed_date < today:
                        reason = "Task is overdue."
                        severity = "high"
                except (ValueError, TypeError):
                    reason = None

            if priority.lower() == "high" and reason is None:
                reason = "High-priority task requires attention."
                severity = "medium"

            if reason:
                escalations.append({
                    "task_id": task_id,
                    "task_title": title,
                    "department": department_name,
                    "severity": severity,
                    "reason": reason,
                    "recommended_action": (
                        "Notify the department head for review."
                    ),
                    "requires_human_review": True
                })

        return {
            "agent": "Escalation Agent",
            "department": department_name,
            "escalation_count": len(escalations),
            "escalations": escalations,
            "notification_sent": False
        }
