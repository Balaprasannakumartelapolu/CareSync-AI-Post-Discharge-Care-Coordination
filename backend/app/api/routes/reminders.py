
from datetime import datetime, date
from uuid import uuid4, UUID
from typing import Optional

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog


router = APIRouter(
    prefix="/api/reminders",
    tags=["Reminders and Escalations"]
)


class ReminderCreateRequest(BaseModel):
    patient_id: str
    task_title: str = Field(min_length=2, max_length=200)
    due_date: str
    message: str = Field(min_length=2, max_length=500)
    workflow_id: Optional[str] = None


# -----------------------------------------
# CREATE REMINDER
# -----------------------------------------

@router.post("/")
def create_reminder(
    request: ReminderCreateRequest,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.id == request.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    try:
        datetime.strptime(request.due_date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Due date must use YYYY-MM-DD format."
        )

    if request.workflow_id:
        try:
            workflow_id = str(UUID(request.workflow_id.strip()))
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail="Invalid workflow ID format."
            )

        workflow = db.query(CareWorkflow).filter(
            CareWorkflow.id == workflow_id,
            CareWorkflow.patient_id == request.patient_id
        ).first()
    else:
        workflow = (
            db.query(CareWorkflow)
            .filter(CareWorkflow.patient_id == request.patient_id)
            .order_by(CareWorkflow.created_at.desc())
            .first()
        )

    if not workflow:
        raise HTTPException(
            status_code=404,
            detail="No matching workflow found for this patient."
        )

    try:
        task = CareTask(
            id=str(uuid4()),
            workflow_id=workflow.id,
            patient_id=request.patient_id,
            title=request.task_title,
            task_type="reminder",
            description=request.message,
            due_date=request.due_date,
            priority="normal",
            status="pending",
            approval_required=True
        )

        db.add(task)

        db.add(
            AgentLog(
                workflow_id=workflow.id,
                agent_name="Reminder and Escalation Agent",
                action="Created follow-up reminder",
                details=request.task_title,
                status="completed",
                tool_name="reminder_tracking",
                tool_result={
                    "task_id": str(task.id),
                    "due_date": request.due_date,
                    "message": request.message,
                    "status": "pending",
                    "notification_sent": False,
                    "simulation": True
                }
            )
        )

        db.commit()
        db.refresh(task)

        return {
            "reminder_id": str(task.id),
            "workflow_id": str(workflow.id),
            "patient_id": request.patient_id,
            "task_title": task.title,
            "due_date": task.due_date,
            "message": task.description,
            "status": task.status,
            "notification_sent": False,
            "simulation": True
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create reminder."
        )


# -----------------------------------------
# MONITOR PATIENT REMINDERS
# -----------------------------------------

@router.get("/{patient_id}")
def monitor_reminders(
    patient_id: str,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    tasks = (
        db.query(CareTask)
        .filter(
            CareTask.patient_id == patient_id,
            CareTask.task_type == "reminder"
        )
        .all()
    )

    today = date.today()
    reminders = []
    escalations = []

    for task in tasks:
        reminder = {
            "reminder_id": str(task.id),
            "task_title": task.title,
            "due_date": task.due_date,
            "message": task.description,
            "status": task.status
        }

        reminders.append(reminder)

        if task.status == "pending" and task.due_date:
            try:
                due = datetime.strptime(
                    task.due_date, "%Y-%m-%d"
                ).date()

                if due < today:
                    escalations.append({
                        "reminder_id": str(task.id),
                        "task_title": task.title,
                        "due_date": task.due_date,
                        "message": "Follow-up task is overdue.",
                        "requires_human_review": True
                    })

            except ValueError:
                continue

    return {
        "patient_id": patient_id,
        "total_reminders": len(reminders),
        "overdue_count": len(escalations),
        "reminders": reminders,
        "escalations": escalations,
        "simulation": True
    }


# -----------------------------------------
# COMPLETE REMINDER
# -----------------------------------------

@router.patch("/{reminder_id}/complete")
def complete_reminder(
    reminder_id: str,
    db: Session = Depends(get_db)
):
    try:
        normalized_id = str(UUID(reminder_id.strip()))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid reminder ID format."
        )

    task = db.query(CareTask).filter(
        CareTask.id == normalized_id,
        CareTask.task_type == "reminder"
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Reminder not found."
        )

    if task.status == "completed":
        raise HTTPException(
            status_code=400,
            detail="Reminder is already completed."
        )

    try:
        task.status = "completed"

        db.add(
            AgentLog(
                workflow_id=task.workflow_id,
                agent_name="Reminder and Escalation Agent",
                action="Completed follow-up reminder",
                details=task.title,
                status="completed",
                tool_name="reminder_completion",
                tool_result={
                    "reminder_id": str(task.id),
                    "status": "completed"
                }
            )
        )

        db.commit()

        return {
            "reminder_id": str(task.id),
            "task_title": task.title,
            "status": "completed",
            "message": "Reminder completed successfully.",
            "simulation": True
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to complete reminder."
        )
