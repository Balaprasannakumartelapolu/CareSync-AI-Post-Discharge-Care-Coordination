
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.workflow import CareWorkflow
from app.db.models.agent_log import AgentLog
from app.agents.medication_agent import MedicationAgent


router = APIRouter(
    prefix="/api/medications",
    tags=["Medication Coordination"]
)

medication_agent = MedicationAgent()


class MedicationCheckRequest(BaseModel):
    workflow_id: str = Field(min_length=1)
    medicine_name: str = Field(min_length=2, max_length=150)


@router.post("/check-availability")
def check_medication(
    request: MedicationCheckRequest,
    db: Session = Depends(get_db)
):
    workflow = (
        db.query(CareWorkflow)
        .filter(CareWorkflow.id == request.workflow_id.strip())
        .first()
    )

    if not workflow:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found."
        )

    try:
        result = medication_agent.check_medicine(
            medicine_name=request.medicine_name
        )

        log = AgentLog(
            workflow_id=workflow.id,
            agent_name="Medication Coordination Agent",
            action="Checked simulated pharmacy availability",
            details=f"Availability check for {request.medicine_name}",
            status="completed",
            tool_name="medication_availability_simulation",
            tool_result=result
        )

        db.add(log)
        db.commit()

        return {
            "workflow_id": str(workflow.id),
            "patient_id": str(workflow.patient_id),
            "medication_check": result,
            "human_review_required": True,
            "message": (
                "Availability results saved. "
                "A human must review them before any medication-related action."
            )
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Medication availability check failed."
        )
