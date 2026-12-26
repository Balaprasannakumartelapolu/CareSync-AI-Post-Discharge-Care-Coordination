
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog

from app.agents.appointment_agent import AppointmentAgent
from app.agents.medication_agent import MedicationAgent
from app.agents.diagnostic_agent import DiagnosticAgent
from app.agents.reminder_agent import ReminderAgent


class WorkflowExecutionService:
    """
    Executes approved care-plan tasks using simulated agents.
    Results are persisted as agent logs and task statuses.
    Consequential actions still require separate human approval.
    """

    def __init__(self):
        self.appointment_agent = AppointmentAgent()
        self.medication_agent = MedicationAgent()
        self.diagnostic_agent = DiagnosticAgent()
        self.reminder_agent = ReminderAgent()

        self.demo_medicines = {
            "paracetamol",
            "metformin",
            "amoxicillin",
            "atorvastatin",
        }

        self.demo_specialties = {
            "cardiology",
            "orthopedics",
            "general medicine",
        }

    def _execute_task(self, task: CareTask):
        text = f"{task.title or ''} {task.description or ''}".lower()

        if task.task_type == "appointment":
            specialty = next(
                (item for item in self.demo_specialties if item in text),
                None,
            )

            if not specialty:
                return {
                    "status": "requires_details",
                    "message": "A recognized appointment specialty is needed.",
                    "simulation": True,
                }

            result = self.appointment_agent.find_appointments(
                specialty=specialty,
                preferred_date=task.due_date,
            )

            return {
                "status": "awaiting_patient_choice",
                "result": result,
                "simulation": True,
            }

        if task.task_type == "medication_access":
            medicine = next(
                (
                    item for item in self.demo_medicines
                    if item in text
                ),
                None,
            )

            if not medicine:
                return {
                    "status": "requires_details",
                    "message": "A specific medicine name is needed.",
                    "simulation": True,
                }

            result = self.medication_agent.check_medicine(medicine)

            return {
                "status": "awaiting_human_review",
                "result": result,
                "simulation": True,
            }

        if task.task_type == "diagnostic_test":
            test_name = (task.description or task.title).strip()

            result = self.diagnostic_agent.track_test(
                patient_id=task.patient_id,
                test_name=test_name,
                due_date=task.due_date,
            )

            return {
                "status": "tracked",
                "result": result,
                "simulation": True,
            }

        if task.task_type == "reminder":
            if not task.due_date:
                return {
                    "status": "requires_details",
                    "message": "A due date is required before preparing a reminder.",
                    "simulation": True,
                }

            try:
                datetime.strptime(task.due_date, "%Y-%m-%d")
            except ValueError:
                return {
                    "status": "requires_details",
                    "message": "The reminder due date must use YYYY-MM-DD format.",
                    "simulation": True,
                }

            result = self.reminder_agent.create_followup(
                patient_id=task.patient_id,
                task_title=task.title,
                due_date=task.due_date,
                message=task.description or task.title,
            )

            return {
                "status": "reminder_prepared",
                "result": result,
                "simulation": True,
                "notification_sent": False,
            }

        return {
            "status": "manual_coordination",
            "message": "This task requires manual coordination.",
            "simulation": True,
        }

    def execute(self, db: Session, workflow_id: str):
        workflow = (
            db.query(CareWorkflow)
            .filter(CareWorkflow.id == workflow_id)
            .first()
        )

        if not workflow:
            raise ValueError("Workflow not found.")

        if workflow.status not in ("approved_pending_execution", "approved"):
            raise ValueError(
                "Only approved workflows awaiting execution can be executed."
            )

        tasks = (
            db.query(CareTask)
            .filter(CareTask.workflow_id == workflow_id)
            .all()
        )

        if not tasks:
            raise ValueError("No care tasks found for this workflow.")

        workflow.status = "executing"
        execution_results = []

        try:
            for task in tasks:
                if task.status not in {"pending", "pending_review"}:
                    continue

                result = self._execute_task(task)

                task.status = result["status"]

                log = AgentLog(
                    workflow_id=workflow.id,
                    agent_name=f"{task.task_type.title()} Agent",
                    action="Executed approved care-plan task",
                    details=f"Task: {task.title}",
                    status="completed",
                    tool_name=f"{task.task_type}_simulation",
                    tool_result=result,
                )

                db.add(log)

                execution_results.append({
                    "task_id": task.id,
                    "task_title": task.title,
                    "task_type": task.task_type,
                    "task_status": task.status,
                    "result": result,
                })

            workflow.status = "awaiting_patient_actions"
            workflow.updated_at = datetime.now(timezone.utc)

            db.commit()

            return {
                "workflow_id": workflow.id,
                "status": workflow.status,
                "tasks_processed": len(execution_results),
                "results": execution_results,
                "message": (
                    "Approved tasks were processed. "
                    "Any required patient choices or human reviews remain pending."
                ),
                "simulation": True,
            }

        except Exception:
            db.rollback()
            raise
            