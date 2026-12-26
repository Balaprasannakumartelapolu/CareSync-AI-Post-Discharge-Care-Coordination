from pydantic import BaseModel, Field
from typing import Any, Optional


class DischargeAnalysisRequest(BaseModel):
    patient_id: str
    discharge_text: str = Field(min_length=20)


class CareTaskResponse(BaseModel):
    task_id: Optional[str] = None
    task_title: str
    task_type: str
    source_instruction: str
    due_date: Optional[str] = None
    priority: str = "medium"
    status: str = "pending_review"
    approval_required: bool = True
    verification_method: Optional[str] = None
    notes: Optional[str] = None


class CarePlanResponse(BaseModel):
    tasks: list[CareTaskResponse]
    requires_human_review: bool = True


class WorkflowResponse(BaseModel):
    workflow_id: str
    patient_id: str
    status: str
    discharge_data: dict[str, Any]
    care_plan: dict[str, Any]
    agent_activity: list[dict[str, Any]]


class WorkflowApprovalRequest(BaseModel):
    approved: bool
    reviewer: str = Field(min_length=2, max_length=100)
    decision_note: Optional[str] = None