
from uuid import uuid4

from app.agents.discharge_agent import DischargeAgent
from app.agents.care_planning_agent import CarePlanningAgent
from app.agents.appointment_agent import AppointmentAgent
from app.agents.medication_agent import MedicationAgent
from app.agents.diagnostic_agent import DiagnosticAgent
from app.agents.reminder_agent import ReminderAgent
from app.agents.reporting_agent import ReportingAgent

from app.agents.department_coordination_agent import (
    DepartmentCoordinationAgent
)
from app.agents.escalation_agent import EscalationAgent
from app.agents.department_performance_agent import (
    DepartmentPerformanceAgent
)


class CareSyncOrchestrator:

    def __init__(self):
        self.discharge_agent = DischargeAgent()
        self.planning_agent = CarePlanningAgent()
        self.appointment_agent = AppointmentAgent()
        self.medication_agent = MedicationAgent()
        self.diagnostic_agent = DiagnosticAgent()
        self.reminder_agent = ReminderAgent()
        self.reporting_agent = ReportingAgent()

        # Department-level agents
        self.department_coordination_agent = (
            DepartmentCoordinationAgent()
        )
        self.escalation_agent = EscalationAgent()
        self.department_performance_agent = (
            DepartmentPerformanceAgent()
        )

        # Temporary prototype memory.
        # Database persistence is handled by the API services.
        self.workflows = {}

    # -----------------------------------------
    # DISCHARGE ANALYSIS
    # -----------------------------------------

    def analyze_discharge(
        self,
        patient_id: str,
        discharge_text: str
    ):
        if not patient_id or not discharge_text.strip():
            raise ValueError(
                "Patient ID and discharge information are required."
            )

        discharge_data = self.discharge_agent.extract_information(
            discharge_text
        )

        care_plan = self.planning_agent.create_plan(
            discharge_data
        )

        workflow_id = str(uuid4())

        workflow = {
            "workflow_id": workflow_id,
            "patient_id": patient_id,
            "discharge_data": discharge_data,
            "care_plan": care_plan,
            "status": "awaiting_human_approval",
            "agent_activity": [
                {
                    "agent": "Discharge Intelligence Agent",
                    "action": "Extracted discharge information",
                    "status": "completed"
                },
                {
                    "agent": "Care Planning Agent",
                    "action": "Generated follow-up care plan",
                    "status": "completed"
                }
            ],
            "execution_results": []
        }

        self.workflows[workflow_id] = workflow

        return {
            "workflow_id": workflow_id,
            "patient_id": patient_id,
            "status": workflow["status"],
            "discharge_data": discharge_data,
            "care_plan": care_plan,
            "agent_activity": workflow["agent_activity"],
            "message": (
                "Care plan generated. Human review and approval "
                "are required before execution."
            )
        }

    # -----------------------------------------
    # HUMAN APPROVAL
    # -----------------------------------------

    def execute_approved_plan(
        self,
        workflow_id: str,
        human_approved: bool = False
    ):
        workflow = self.workflows.get(workflow_id)

        if not workflow:
            raise ValueError("Workflow not found.")

        if not human_approved:
            raise PermissionError(
                "Human approval is required before execution."
            )

        if workflow["status"] != "awaiting_human_approval":
            raise ValueError(
                "Workflow is not awaiting approval."
            )

        workflow["status"] = "approved"

        workflow["agent_activity"].append({
            "agent": "CareSync Orchestrator",
            "action": "Human approval received",
            "status": "completed"
        })

        workflow["status"] = "approved_pending_execution"

        return {
            "workflow_id": workflow_id,
            "status": workflow["status"],
            "message": (
                "Plan approved. It is ready for reviewed task "
                "execution through the appropriate agents."
            ),
            "agent_activity": workflow["agent_activity"]
        }

    # -----------------------------------------
    # GET WORKFLOW
    # -----------------------------------------

    def get_workflow(self, workflow_id: str):
        workflow = self.workflows.get(workflow_id)

        if not workflow:
            raise ValueError("Workflow not found.")

        return workflow

    # -----------------------------------------
    # DEPARTMENT COORDINATION AGENT
    # -----------------------------------------

    def coordinate_department(
        self,
        department_name: str,
        tasks: list
    ):
        return self.department_coordination_agent.analyze_department(
            department_name=department_name,
            tasks=tasks
        )

    # -----------------------------------------
    # ESCALATION AGENT
    # -----------------------------------------

    def analyze_escalations(
        self,
        tasks: list,
        department_name: str | None = None
    ):
        return self.escalation_agent.analyze_tasks(
            tasks=tasks,
            department_name=department_name
        )

    # -----------------------------------------
    # DEPARTMENT PERFORMANCE AGENT
    # -----------------------------------------

    def generate_department_report(
        self,
        department_name: str,
        tasks: list
    ):
        return self.department_performance_agent.generate_report(
            department_name=department_name,
            tasks=tasks
        )

    # -----------------------------------------
    # PATIENT REPORT
    # -----------------------------------------

    def generate_patient_report(self, patient_id: str):
        patient_workflows = [
            workflow
            for workflow in self.workflows.values()
            if workflow["patient_id"] == patient_id
        ]

        care_tasks = []

        for workflow in patient_workflows:
            tasks = workflow["care_plan"].get("tasks", [])
            care_tasks.extend(tasks)

        return self.reporting_agent.generate_report(
            patient_id=patient_id,
            care_tasks=care_tasks,
            appointments=[],
            diagnostics=[],
            reminders=[]
        )
