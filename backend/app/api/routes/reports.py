
from collections import Counter

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.patient import Patient
from app.db.models.appointment import Appointment
from app.db.models.agent_log import AgentLog
from app.agents.reporting_agent import ReportingAgent


router = APIRouter(
    prefix="/api/reports",
    tags=["Patient Reports"]
)

reporting_agent = ReportingAgent()


@router.get("/{patient_id}")
def generate_patient_report(
    patient_id: str,
    db: Session = Depends(get_db)
):
    # -----------------------------------------
    # FETCH PATIENT
    # -----------------------------------------

    patient = db.query(Patient).filter(
        Patient.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    # -----------------------------------------
    # FETCH WORKFLOWS
    # -----------------------------------------

    workflows = db.query(CareWorkflow).filter(
        CareWorkflow.patient_id == patient_id
    ).order_by(
        CareWorkflow.updated_at.desc(),
        CareWorkflow.created_at.desc()
    ).all()

    latest_workflow = workflows[0] if workflows else None

    workflow_ids = [workflow.id for workflow in workflows]

    # -----------------------------------------
    # FETCH CARE TASKS
    # -----------------------------------------

    tasks = db.query(CareTask).filter(
        CareTask.patient_id == patient_id
    ).all()

    care_tasks = [
        {
            "task_id": str(task.id),
            "task_title": task.title,
            "task_type": task.task_type,
            "status": task.status,
            "priority": task.priority,
            "due_date": task.due_date
        }
        for task in tasks
    ]

    # -----------------------------------------
    # FETCH APPOINTMENTS
    # -----------------------------------------

    appointment_records = db.query(Appointment).filter(
        Appointment.patient_id == patient_id
    ).order_by(
        Appointment.created_at.desc()
    ).all()

    appointments = [
        {
            "appointment_id": str(item.id),
            "request_id": item.request_id,
            "slot_id": item.slot_id,
            "specialty": item.specialty,
            "appointment_date": item.appointment_date,
            "appointment_time": item.appointment_time,
            "status": item.status,
            "simulation": item.simulation
        }
        for item in appointment_records
    ]

    # -----------------------------------------
    # FETCH DIAGNOSTIC TASKS
    # -----------------------------------------

    diagnostic_tasks = [
        task for task in tasks
        if task.task_type == "diagnostic_test"
    ]

    diagnostics = [
        {
            "task_id": str(task.id),
            "test_name": task.title,
            "due_date": task.due_date,
            "status": task.status,
            "priority": task.priority
        }
        for task in diagnostic_tasks
    ]

    # -----------------------------------------
    # FETCH REMINDER TASKS
    # -----------------------------------------

    reminder_tasks = [
        task for task in tasks
        if task.task_type == "reminder"
    ]

    reminders = [
        {
            "reminder_id": str(task.id),
            "task_title": task.title,
            "due_date": task.due_date,
            "message": task.description,
            "status": task.status
        }
        for task in reminder_tasks
    ]

    # -----------------------------------------
    # FETCH AGENT EXECUTION LOGS
    # -----------------------------------------

    agent_logs = []

    if workflow_ids:
        agent_logs = db.query(AgentLog).filter(
            AgentLog.workflow_id.in_(workflow_ids),
            AgentLog.action == "Executed approved care-plan task"
        ).order_by(
            AgentLog.created_at.desc()
        ).all()

    execution_records = []

    for log in agent_logs:
        result = log.tool_result or {}

        if not isinstance(result, dict):
            result = {}

        execution_records.append({
            "agent_name": log.agent_name,
            "action": log.action,
            "log_status": log.status,
            "task_status": result.get("status", "unknown"),
            "tool_name": log.tool_name,
            "simulation": result.get("simulation", True),
            "created_at": log.created_at
        })

    # -----------------------------------------
    # EXECUTION STATUS SUMMARY
    # -----------------------------------------

    execution_statuses = [
        record["task_status"]
        for record in execution_records
    ]

    execution_counts = Counter(execution_statuses)

    execution_summary = {
        "total_agent_operations": len(execution_records),

        "successful_agent_operations": sum(
            1 for record in execution_records
            if record["log_status"] == "completed"
        ),

        "failed_agent_operations": sum(
            1 for record in execution_records
            if record["log_status"] == "failed"
        ),

        "awaiting_patient_choice": execution_counts.get(
            "awaiting_patient_choice", 0
        ),

        "awaiting_human_review": execution_counts.get(
            "awaiting_human_review", 0
        ),

        "tracked": execution_counts.get("tracked", 0),

        "reminders_prepared": execution_counts.get(
            "reminder_prepared", 0
        ),

        "requires_details": execution_counts.get(
            "requires_details", 0
        ),

        "manual_coordination": execution_counts.get(
            "manual_coordination", 0
        )
    }

    # -----------------------------------------
    # TASK STATUS BREAKDOWN
    # -----------------------------------------

    task_status_counts = dict(
        Counter(task.status for task in tasks)
    )

    # -----------------------------------------
    # GENERATE REPORT
    # -----------------------------------------

    report = reporting_agent.generate_report(
        patient_id=patient_id,
        care_tasks=care_tasks,
        appointments=appointments,
        diagnostics=diagnostics,
        reminders=reminders
    )

    # -----------------------------------------
    # ADD PATIENT INFORMATION
    # -----------------------------------------

    report["patient_name"] = patient.name
    report["total_workflows"] = len(workflows)

    report["workflow_statuses"] = [
        workflow.status for workflow in workflows
    ]

    # -----------------------------------------
    # LATEST WORKFLOW
    # -----------------------------------------

    report["latest_workflow"] = (
        {
            "workflow_id": str(latest_workflow.id),
            "status": latest_workflow.status,
            "created_at": latest_workflow.created_at,
            "updated_at": latest_workflow.updated_at
        }
        if latest_workflow else None
    )

    # -----------------------------------------
    # EXECUTION INFORMATION
    # -----------------------------------------

    report["execution_summary"] = execution_summary
    report["execution_records"] = execution_records
    report["task_status_breakdown"] = task_status_counts

    return report
