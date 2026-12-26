class VerificationAgent:

    def verify_task(
        self,
        task_id: str,
        task_title: str,
        evidence: str,
        expected_status: str
    ):
        if not task_id or not task_title:
            raise ValueError("Task ID and task title are required.")

        if expected_status not in [
            "pending",
            "in_progress",
            "completed"
        ]:
            raise ValueError("Invalid task status.")

        if expected_status != "completed":
            return {
                "task_id": task_id,
                "task_title": task_title,
                "status": expected_status,
                "verification_status": "not_completed",
                "verified": False,
                "message": "The task is not marked as completed."
            }

        if not evidence or not evidence.strip():
            return {
                "task_id": task_id,
                "task_title": task_title,
                "verification_status": "evidence_missing",
                "verified": False,
                "message": "Completion evidence is required."
            }

        return {
            "task_id": task_id,
            "task_title": task_title,
            "verification_status": "awaiting_human_review",
            "verified": False,
            "evidence": evidence.strip(),
            "message": (
                "Evidence submitted. Human review is required "
                "before the task can be marked verified."
            )
        }