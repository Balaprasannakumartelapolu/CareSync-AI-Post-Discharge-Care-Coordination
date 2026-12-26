from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog
from app.agents.verification_agent import VerificationAgent


router = APIRouter(
    prefix="/api/verification",
    tags=["Task Verification"]
)

verification_agent = VerificationAgent()


class VerificationRequest(BaseModel):
    evidence: str = Field(min_length=5, max_length=2000)


@router.post("/{task_id}")
def verify_task(
    task_id: str,
    request: VerificationRequest,
    db: Session = Depends(get_db)
):
    task = db.query(CareTask).filter(
        CareTask.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    result = verification_agent.verify_task(
        task_id=task.id,
        task_title=task.title,
        evidence=request.evidence,
        expected_status="completed"
    )

    db.add(
        AgentLog(
            workflow_id=task.workflow_id,
            agent_name="Verification Agent",
            action="Submitted task completion evidence",
            details=request.evidence,
            status="awaiting_human_review"
        )
    )

    db.commit()

    return {
        "task_id": task.id,
        "verification": result,
        "message": "Evidence submitted for human review."
    }