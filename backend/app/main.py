
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.database import Base, engine

# -----------------------------------------
# IMPORT DATABASE MODELS
# -----------------------------------------

from app.db.models.patient import Patient
from app.db.models.workflow import CareWorkflow
from app.db.models.task import CareTask
from app.db.models.approval import ApprovalRequest
from app.db.models.agent_log import AgentLog
from app.db.models.appointment import Appointment
from app.db.models.user import User


# -----------------------------------------
# IMPORT API ROUTERS
# -----------------------------------------

from app.api.routes import (
    auth,
    patients,
    workflows,
    approvals,
    tasks,
    appointments,
    medications,
    diagnostics,
    reminders,
    reports,
    verification,
    agent_activity,
    departments
)


# -----------------------------------------
# APPLICATION INITIALIZATION
# -----------------------------------------

app = FastAPI(
    title="CareSync Medical API",
    description=(
        "AI-powered post-discharge care coordination "
        "and multi-agent management platform with "
        "department intelligence, escalation and "
        "performance monitoring."
    ),
    version="1.1.0"
)


# -----------------------------------------
# CORS CONFIGURATION
# -----------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_ORIGIN,
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# -----------------------------------------
# DATABASE INITIALIZATION
# -----------------------------------------

Base.metadata.create_all(bind=engine)


# -----------------------------------------
# REGISTER EXISTING API ROUTERS
# -----------------------------------------

app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(workflows.router)
app.include_router(approvals.router)
app.include_router(tasks.router)
app.include_router(appointments.router)
app.include_router(medications.router)
app.include_router(diagnostics.router)
app.include_router(reminders.router)
app.include_router(reports.router)
app.include_router(verification.router)
app.include_router(agent_activity.router)


# -----------------------------------------
# DEPARTMENT INTELLIGENCE ROUTER
# -----------------------------------------

app.include_router(departments.router)


# -----------------------------------------
# ROOT ENDPOINT
# -----------------------------------------

@app.get("/")
def root():
    return {
        "application": "CareSync Medical",
        "status": "running",
        "version": "1.1.0",
        "message": (
            "CareSync backend with department "
            "intelligence agents is operational."
        )
    }


# -----------------------------------------
# HEALTH CHECK
# -----------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "initialized",
        "application": "CareSync Medical",
        "department_agents": [
            "Department Coordination Agent",
            "Escalation Agent",
            "Department Performance Agent"
        ]
    }
