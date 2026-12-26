
class DepartmentPerformanceAgent:
    """
    Generates department-level operational performance summaries.
    Uses task status and workload data.
    """

    def generate_report(self, department_name, tasks):
        total = len(tasks)
        completed = 0
        pending = 0
        overdue = 0
        high_priority = 0

        from datetime import date, datetime

        today = date.today()

        for task in tasks:
            if hasattr(task, "status"):
                status = task.status
                priority = task.priority
                due_date = task.due_date
            else:
                status = task.get("status", "pending")
                priority = task.get("priority", "medium")
                due_date = task.get("due_date")

            if status == "completed":
                completed += 1
            elif status != "cancelled":
                pending += 1

            if priority.lower() == "high" and status not in (
                "completed",
                "cancelled"
            ):
                high_priority += 1

            if due_date and status not in ("completed", "cancelled"):
                try:
                    due = datetime.strptime(
                        due_date[:10], "%Y-%m-%d"
                    ).date()

                    if due < today:
                        overdue += 1
                except (ValueError, TypeError):
                    pass

        completion_rate = (
            round((completed / total) * 100, 2)
            if total else 0
        )

        return {
            "agent": "Department Performance Agent",
            "department": department_name,
            "total_tasks": total,
            "completed_tasks": completed,
            "pending_tasks": pending,
            "overdue_tasks": overdue,
            "high_priority_tasks": high_priority,
            "completion_rate": completion_rate,
            "performance_status": (
                "Needs Attention" if overdue > 0
                else "On Track"
            ),
            "requires_human_review": True
        }
