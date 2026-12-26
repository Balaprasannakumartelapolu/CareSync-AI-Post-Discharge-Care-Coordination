
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.approval import ApprovalRequest
from app.db.models.agent_log import AgentLog
from app.schemas.workflow import WorkflowApprovalRequest


router = APIRouter(
    prefix="/api/approvals",
    tags=["Human Approvals"]
)


@router.post("/{workflow_id}")
def review_workflow(
    workflow_id: str,
    request: WorkflowApprovalRequest,
    db: Session = Depends(get_db)
):
    # Find the workflow
    workflow = db.query(CareWorkflow).filter(
        CareWorkflow.id == workflow_id.strip()
    ).first()

    if not workflow:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found."
        )

    # Prevent duplicate approvals
    if workflow.status != "awaiting_human_approval":
        raise HTTPException(
            status_code=400,
            detail=f"Workflow already reviewed. Current status: {workflow.status}"
        )

    try:
        decision = (
            "approved_pending_execution"
            if request.approved
            else "rejected"
        )

        # Save human approval decision
        approval = ApprovalRequest(
            workflow_id=workflow.id,
            requested_action="Review generated care plan",
            status="approved" if request.approved else "rejected",
            reviewed_by=request.reviewer,
            decision_note=request.decision_note,
            reviewed_at=datetime.now(timezone.utc)
        )

        db.add(approval)

        # Update workflow state
        workflow.status = decision

        # Update associated care tasks
        tasks = db.query(CareTask).filter(
            CareTask.workflow_id == workflow.id
        ).all()

        for task in tasks:
            if request.approved:
                task.status = "pending"
            else:
                task.status = "rejected"

        # Record approval activity
        db.add(
            AgentLog(
                workflow_id=workflow.id,
                agent_name="CareSync Approval Gateway",
                action="Human reviewed care plan",
                details=(
                    f"Reviewer: {request.reviewer}. "
                    f"Decision: {'Approved' if request.approved else 'Rejected'}. "
                    f"{request.decision_note or ''}"
                ),
                status="completed"
            )
        )

        db.commit()

        return {
            "workflow_id": workflow.id,
            "decision": "approved" if request.approved else "rejected",
            "workflow_status": workflow.status,
            "reviewed_by": request.reviewer,
            "tasks_affected": len(tasks),
            "message": (
                "Care plan approved. Tasks are queued for controlled "
                "agent execution."
                if request.approved
                else "Care plan rejected. No tasks will be executed."
            ),
            "requires_execution": request.approved
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save the approval decision."
        )


@router.get("/")
def get_approval_requests(
    db: Session = Depends(get_db)
):
    approvals = db.query(ApprovalRequest).order_by(
        ApprovalRequest.created_at.desc()
    ).all()

    return [
        {
            "id": approval.id,
            "workflow_id": approval.workflow_id,
            "requested_action": approval.requested_action,
            "status": approval.status,
            "reviewed_by": approval.reviewed_by,
            "decision_note": approval.decision_note,
            "created_at": approval.created_at,
            "reviewed_at": approval.reviewed_at
        }
        for approval in approvals
    ]
