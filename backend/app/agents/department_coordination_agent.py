
from collections import Counter
from datetime import date, datetime


class DepartmentCoordinationAgent:
    """
    Analyzes department workload and recommends task allocation.
    It does not autonomously reassign clinical responsibilities.
    """

    def analyze_department(self, department_name, tasks):
        if not department_name:
            raise ValueError("Department name is required.")

        workload = Counter()
        overdue_tasks = []
        high_priority_tasks = []

        today = date.today()

        for task in tasks:
            task_type = (
                task.task_type
                if hasattr(task, "task_type")
                else task.get("task_type", "general")
            )

            status = (
                task.status
                if hasattr(task, "status")
                else task.get("status", "pending")
            )

            priority = (
                task.priority
                if hasattr(task, "priority")
                else task.get("priority", "medium")
            )

            due_date = (
                task.due_date
                if hasattr(task, "due_date")
                else task.get("due_date")
            )

            if status not in ("completed", "cancelled"):
                workload[task_type] += 1

            if priority.lower() == "high" and status not in (
                "completed",
                "cancelled"
            ):
                high_priority_tasks.append(task)

            if due_date and status not in ("completed", "cancelled"):
                try:
                    parsed_date = datetime.strptime(
                        due_date[:10], "%Y-%m-%d"
                    ).date()

                    if parsed_date < today:
                        overdue_tasks.append(task)
                except (ValueError, TypeError):
                    pass

        recommendations = []

        if overdue_tasks:
            recommendations.append({
                "type": "overdue_workload",
                "priority": "high",
                "message": (
                    f"{len(overdue_tasks)} overdue tasks require "
                    f"review in {department_name}."
                )
            })

        if high_priority_tasks:
            recommendations.append({
                "type": "priority_review",
                "priority": "high",
                "message": (
                    f"{len(high_priority_tasks)} high-priority tasks "
                    "need department-head review."
                )
            })

        if not recommendations:
            recommendations.append({
                "type": "normal",
                "priority": "low",
                "message": "Department workload is within the monitored task categories."
            })

        return {
            "agent": "Department Coordination Agent",
            "department": department_name,
            "total_open_tasks": sum(workload.values()),
            "workload_by_type": dict(workload),
            "overdue_count": len(overdue_tasks),
            "high_priority_count": len(high_priority_tasks),
            "recommendations": recommendations,
            "requires_human_review": True
        }
