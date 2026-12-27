
from uuid import uuid4, UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog

from app.schemas.workflow import (
    DischargeAnalysisRequest,
    WorkflowResponse
)

from app.agents.orchestrator import CareSyncOrchestrator
from app.services.workflow_execution_service import WorkflowExecutionService


router = APIRouter(
    prefix="/api/workflows",
    tags=["Care Workflows"]
)

orchestrator = CareSyncOrchestrator()
execution_service = WorkflowExecutionService()


# -----------------------------------------
# ANALYZE DISCHARGE AND CREATE WORKFLOW
# -----------------------------------------

@router.post("/analyze", response_model=WorkflowResponse)
def analyze_discharge(
    request: DischargeAnalysisRequest,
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
        result = orchestrator.analyze_discharge(
            patient_id=request.patient_id,
            discharge_text=request.discharge_text
        )

        workflow_id = str(UUID(str(result["workflow_id"])))

        workflow = CareWorkflow(
            id=workflow_id,
            patient_id=request.patient_id,
            status=result["status"],
            discharge_data=result["discharge_data"],
            care_plan=result["care_plan"],
            agent_activity=result["agent_activity"]
        )

        db.add(workflow)
        db.flush()

        for task in result["care_plan"].get("tasks", []):
            db.add(
                CareTask(
                    id=str(uuid4()),
                    workflow_id=workflow_id,
                    patient_id=request.patient_id,
                    title=task.get("task_title", "Untitled task"),
                    task_type=task.get("task_type", "follow_up"),
                    description=task.get("source_instruction"),
                    due_date=task.get("due_date"),
                    priority=task.get("priority", "medium"),
                    status="pending_review",
                    approval_required=True
                )
            )

        for activity in result["agent_activity"]:
            db.add(
                AgentLog(
                    workflow_id=workflow_id,
                    agent_name=activity["agent"],
                    action=activity["action"],
                    status=activity["status"]
                )
            )

        db.commit()
        db.refresh(workflow)

        return result

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Discharge analysis failed: {str(error)}"
        )


# -----------------------------------------
# GET ALL WORKFLOWS
# -----------------------------------------

@router.get("/")
def get_all_workflows(
    db: Session = Depends(get_db)
):
    workflows = db.query(CareWorkflow).all()

    return [
        {
            "workflow_id": str(workflow.id),
            "patient_id": str(workflow.patient_id),
            "status": workflow.status
        }
        for workflow in workflows
    ]


# -----------------------------------------
# EXECUTE HUMAN-APPROVED WORKFLOW
# -----------------------------------------

@router.post("/{workflow_id}/execute")
def execute_workflow(
    workflow_id: str,
    db: Session = Depends(get_db)
):
    try:
        normalized_id = str(UUID(workflow_id.strip()))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid workflow ID format."
        )

    workflow = db.query(CareWorkflow).filter(
        CareWorkflow.id == normalized_id
    ).first()

    if not workflow:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found."
        )

    if workflow.status not in ("approved_pending_execution", "approved"):
        raise HTTPException(
            status_code=400,
            detail="Workflow must be human-approved before execution."
        )

    try:
        return execution_service.execute(
            db=db,
            workflow_id=normalized_id
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Workflow execution failed. Check the backend logs."
        )


# -----------------------------------------
# GET INDIVIDUAL WORKFLOW
# -----------------------------------------

@router.get("/{workflow_id}")
def get_workflow(
    workflow_id: str,
    db: Session = Depends(get_db)
):
    try:
        normalized_id = str(UUID(workflow_id.strip()))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid workflow ID format."
        )

    workflow = db.query(CareWorkflow).filter(
        CareWorkflow.id == normalized_id
    ).first()

    if workflow is None:
        raise HTTPException(
            status_code=404,
            detail={
                "message": "Workflow not found.",
                "requested_id": normalized_id
            }
        )

    tasks = db.query(CareTask).filter(
        CareTask.workflow_id == workflow.id
    ).all()

    return {
        "workflow_id": str(workflow.id),
        "patient_id": str(workflow.patient_id),
        "status": workflow.status,
        "discharge_data": workflow.discharge_data,
        "care_plan": workflow.care_plan,
        "tasks": [
            {
                "id": str(task.id),
                "title": task.title,
                "type": task.task_type,
                "status": task.status,
                "priority": task.priority,
                "due_date": task.due_date
            }
            for task in tasks
        ],
        "agent_activity": workflow.agent_activity
    }
