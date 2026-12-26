
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.task import CareTask
from app.db.models.agent_log import AgentLog
from app.agents.orchestrator import CareSyncOrchestrator


router = APIRouter(
    prefix="/api/departments",
    tags=["Department Intelligence"]
)

orchestrator = CareSyncOrchestrator()


def get_department_tasks(db: Session, department_name: str):
    patients = db.query(Patient).filter(
        Patient.department_name == department_name
    ).all()

    patient_ids = [patient.id for patient in patients]

    if not patient_ids:
        return []

    return db.query(CareTask).filter(
        CareTask.patient_id.in_(patient_ids)
    ).all()


def save_agent_log(db, workflow_id, agent_name, action, result):
    log = AgentLog(
        workflow_id=workflow_id,
        agent_name=agent_name,
        action=action,
        details=f"Department: {result.get('department')}",
        status="completed",
        tool_name="department_analysis",
        tool_result=result
    )

    db.add(log)


@router.get("/{department_name}/overview")
def department_overview(
    department_name: str,
    db: Session = Depends(get_db)
):
    department_name = department_name.strip()

    if not department_name:
        raise HTTPException(
            status_code=400,
            detail="Department name is required."
        )

    tasks = get_department_tasks(db, department_name)

    coordination = orchestrator.coordinate_department(
        department_name,
        tasks
    )

    escalations = orchestrator.analyze_escalations(
        tasks,
        department_name
    )

    performance = orchestrator.generate_department_report(
        department_name,
        tasks
    )

    save_agent_log(
        db,
        None,
        "Department Coordination Agent",
        "Analyzed department workload",
        coordination
    )

    save_agent_log(
        db,
        None,
        "Escalation Agent",
        "Analyzed overdue and high-priority tasks",
        escalations
    )

    save_agent_log(
        db,
        None,
        "Department Performance Agent",
        "Generated department performance report",
        performance
    )

    db.commit()

    return {
        "department": department_name,
        "total_patients": db.query(Patient).filter(
            Patient.department_name == department_name
        ).count(),
        "coordination": coordination,
        "escalations": escalations,
        "performance": performance
    }


@router.get("/{department_name}/coordination")
def department_coordination(
    department_name: str,
    db: Session = Depends(get_db)
):
    tasks = get_department_tasks(db, department_name)

    return orchestrator.coordinate_department(
        department_name,
        tasks
    )


@router.get("/{department_name}/escalations")
def department_escalations(
    department_name: str,
    db: Session = Depends(get_db)
):
    tasks = get_department_tasks(db, department_name)

    return orchestrator.analyze_escalations(
        tasks,
        department_name
    )


@router.get("/{department_name}/performance")
def department_performance(
    department_name: str,
    db: Session = Depends(get_db)
):
    tasks = get_department_tasks(db, department_name)

    return orchestrator.generate_department_report(
        department_name,
        tasks
    )
