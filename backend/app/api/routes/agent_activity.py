from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.agent_log import AgentLog
from app.db.models.workflow import CareWorkflow


router = APIRouter(
    prefix="/api/agent-activity",
    tags=["Agent Activity"]
)


@router.get("/")
def get_all_activity(db: Session = Depends(get_db)):
    logs = db.query(AgentLog).order_by(
        AgentLog.created_at.desc()
    ).all()

    return [
        {
            "id": log.id,
            "workflow_id": log.workflow_id,
            "agent_name": log.agent_name,
            "action": log.action,
            "details": log.details,
            "status": log.status,
            "tool_name": log.tool_name,
            "tool_result": log.tool_result,
            "created_at": log.created_at
        }
        for log in logs
    ]


@router.get("/{workflow_id}")
def get_workflow_activity(
    workflow_id: str,
    db: Session = Depends(get_db)
):
    workflow = db.query(CareWorkflow).filter(
        CareWorkflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found."
        )

    logs = db.query(AgentLog).filter(
        AgentLog.workflow_id == workflow_id
    ).order_by(
        AgentLog.created_at.asc()
    ).all()

    return [
        {
            "id": log.id,
            "agent_name": log.agent_name,
            "action": log.action,
            "details": log.details,
            "status": log.status,
            "created_at": log.created_at
        }
        for log in logs
    ]