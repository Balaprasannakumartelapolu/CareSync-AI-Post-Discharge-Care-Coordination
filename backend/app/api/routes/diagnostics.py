
from uuid import uuid4, UUID

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog


router = APIRouter(
    prefix="/api/diagnostics",
    tags=["Diagnostic Tracking"]
)


class DiagnosticCreateRequest(BaseModel):
    patient_id: str
    test_name: str = Field(min_length=2, max_length=150)
    due_date: Optional[str] = None
    workflow_id: Optional[str] = None


class DiagnosticStatusRequest(BaseModel):
    status: str


# -----------------------------------------
# CREATE DIAGNOSTIC TASK
# -----------------------------------------

@router.post("/")
def create_diagnostic(
    request: DiagnosticCreateRequest,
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

    workflow = None

    if request.workflow_id:
        try:
            normalized_id = str(UUID(request.workflow_id.strip()))
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail="Invalid workflow ID format."
            )

        workflow = db.query(CareWorkflow).filter(
            CareWorkflow.id == normalized_id,
            CareWorkflow.patient_id == request.patient_id
        ).first()

        if not workflow:
            raise HTTPException(
                status_code=404,
                detail="Workflow not found for this patient."
            )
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
                detail="No workflow found for this patient."
            )

    try:
        task = CareTask(
            id=str(uuid4()),
            workflow_id=workflow.id,
            patient_id=request.patient_id,
            title=request.test_name,
            task_type="diagnostic_test",
            description=request.test_name,
            due_date=request.due_date,
            priority="normal",
            status="pending",
            approval_required=True
        )

        db.add(task)

        db.add(
            AgentLog(
                workflow_id=workflow.id,
                agent_name="Diagnostic Tracking Agent",
                action="Created diagnostic tracking task",
                details=f"Diagnostic test: {request.test_name}",
                status="completed",
                tool_name="diagnostic_tracking",
                tool_result={
                    "test_name": request.test_name,
                    "due_date": request.due_date,
                    "status": "pending",
                    "simulation": True
                }
            )
        )

        db.commit()
        db.refresh(task)

        return {
            "task_id": str(task.id),
            "workflow_id": str(workflow.id),
            "patient_id": str(patient.id),
            "test_name": task.title,
            "due_date": task.due_date,
            "status": task.status,
            "human_review_required": True,
            "simulation": True
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create diagnostic task."
        )


# -----------------------------------------
# GET PATIENT DIAGNOSTIC TASKS
# -----------------------------------------

@router.get("/{patient_id}")
def get_diagnostics(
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
            CareTask.task_type == "diagnostic_test"
        )
        .all()
    )

    pending = [
        {
            "task_id": str(task.id),
            "test_name": task.title,
            "due_date": task.due_date,
            "status": task.status
        }
        for task in tasks
        if task.status != "completed"
    ]

    return {
        "patient_id": patient_id,
        "total_tests": len(tasks),
        "pending_tests": pending,
        "pending_count": len(pending),
        "simulation": True
    }


# -----------------------------------------
# UPDATE DIAGNOSTIC TASK STATUS
# -----------------------------------------

@router.patch("/{task_id}/status")
def update_diagnostic_status(
    task_id: str,
    request: DiagnosticStatusRequest,
    db: Session = Depends(get_db)
):
    allowed_statuses = ["pending", "scheduled", "completed"]

    if request.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid diagnostic status."
        )

    try:
        normalized_id = str(UUID(task_id.strip()))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid task ID format."
        )

    task = db.query(CareTask).filter(
        CareTask.id == normalized_id,
        CareTask.task_type == "diagnostic_test"
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Diagnostic task not found."
        )

    try:
        task.status = request.status

        db.add(
            AgentLog(
                workflow_id=task.workflow_id,
                agent_name="Diagnostic Tracking Agent",
                action="Updated diagnostic task status",
                details=f"{task.title}: {request.status}",
                status="completed",
                tool_name="diagnostic_status_update",
                tool_result={
                    "task_id": str(task.id),
                    "new_status": request.status
                }
            )
        )

        db.commit()

        return {
            "task_id": str(task.id),
            "test_name": task.title,
            "status": task.status,
            "message": "Diagnostic status updated successfully.",
            "simulation": True
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update diagnostic status."
        )
