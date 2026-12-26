from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog


router = APIRouter(
    prefix="/api/tasks",
    tags=["Care Tasks"]
)


@router.get("/")
def get_all_tasks(db: Session = Depends(get_db)):
    tasks = db.query(CareTask).order_by(
        CareTask.created_at.desc()
    ).all()

    return [
        {
            "id": task.id,
            "workflow_id": task.workflow_id,
            "patient_id": task.patient_id,
            "title": task.title,
            "type": task.task_type,
            "description": task.description,
            "due_date": task.due_date,
            "priority": task.priority,
            "status": task.status,
            "approval_required": task.approval_required
        }
        for task in tasks
    ]


@router.get("/{patient_id}")
def get_patient_tasks(
    patient_id: str,
    db: Session = Depends(get_db)
):
    tasks = db.query(CareTask).filter(
        CareTask.patient_id == patient_id
    ).all()

    return [
        {
            "id": task.id,
            "title": task.title,
            "type": task.task_type,
            "due_date": task.due_date,
            "priority": task.priority,
            "status": task.status
        }
        for task in tasks
    ]


@router.patch("/{task_id}/status")
def update_task_status(
    task_id: str,
    status: str,
    db: Session = Depends(get_db)
):
    allowed_statuses = [
        "pending",
        "in_progress",
        "completed",
        "rejected"
    ]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid task status."
        )

    task = db.query(CareTask).filter(
        CareTask.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    if status == "completed":
        raise HTTPException(
            status_code=403,
            detail="Completion requires verification evidence and human review."
        )

    task.status = status

    db.add(
        AgentLog(
            workflow_id=task.workflow_id,
            agent_name="Care Task Manager",
            action="Updated task status",
            details=f"Task {task.id} changed to {status}",
            status="completed"
        )
    )

    db.commit()

    return {
        "task_id": task.id,
        "status": task.status,
        "message": "Task status updated successfully."
    }