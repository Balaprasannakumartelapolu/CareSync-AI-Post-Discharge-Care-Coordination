# CareSync Medical

**AI-assisted post-discharge care coordination with human oversight.**

CareSync Medical helps hospital teams manage the transition from hospital to home. It converts discharge instructions into structured follow-up tasks, coordinates those tasks through specialized agents, and keeps healthcare professionals in control of approvals and consequential actions.

<p align="center">
  <a href="https://caresync-medical-frontend.onrender.com"><strong>Live Application</strong></a> ·
  <a href="https://caresync-medical-api.onrender.com/docs"><strong>API Documentation</strong></a> ·
  <a href="https://github.com/Balaprasannakumartelapolu/CareSync-AI-Post-Discharge-Care-Coordination"><strong>Source Code</strong></a>
</p>

---

## The Problem

After discharge, patients may need appointments, medication access, diagnostic tests, reminders, and follow-up reviews. These activities can be spread across teams and systems, making it difficult to track what needs attention.

## The Solution

CareSync provides one workspace for patient records, discharge analysis, care plans, human approvals, coordination tasks, agent activity, and patient reports.

## How It Works

1. **Select a patient** and submit the discharge summary.
2. **Extract instructions** and identify follow-up requirements.
3. **Generate a care plan** with structured tasks.
4. **Review the plan** and approve or reject it through the human-approval step.
5. **Process approved tasks** through the relevant coordination agents.
6. **Monitor progress** through task records, agent activity, and reports.

## Core Modules

| Module | Purpose |
|---|---|
| **Patients** | Maintain patient profiles and records. |
| **Discharge Analysis** | Turn discharge summaries into structured follow-up information. |
| **Care Plans** | Organize recommended follow-up tasks and priorities. |
| **Human Approvals** | Let authorized staff review and decide on proposed care plans. |
| **Appointments** | Track appointment-related coordination. |
| **Medications** | Track medication-access coordination. |
| **Diagnostics** | Track recommended diagnostic tests. |
| **Reminders** | Organize reminders and follow-up actions. |
| **Agent Activity** | Show agent operations, outcomes, and failures. |
| **Reports** | Summarize workflow status, care tasks, and agent operations. |

## Multi-Agent System

CareSync uses specialized agents coordinated through a central workflow.

| Agent | Responsibility |
|---|---|
| **Discharge Intelligence Agent** | Extracts diagnoses, instructions, and follow-up information from discharge text. |
| **Care Planning Agent** | Converts extracted information into structured care tasks. |
| **Appointment Agent** | Handles appointment-related coordination tasks. |
| **Medication Agent** | Handles medication-access coordination tasks. |
| **Diagnostic Agent** | Handles diagnostic-test coordination tasks. |
| **Reminder Agent** | Handles reminder and follow-up tasks. |
| **Department Coordination Agent** | Supports coordination across hospital departments. |
| **Escalation Agent** | Identifies tasks that may require escalation. |
| **Department Performance Agent** | Produces department-level performance summaries. |
| **Reporting Agent** | Generates patient-care reports. |
| **Verification Agent** | Supports workflow and action verification. |

## Application Screenshots

### 1. Dashboard
The dashboard provides a high-level view of registered patients, care workflows, recent agent activity, and coordination status.

![CareSync Medical dashboard](assets/dashboard.webp)

### 2. Discharge Analysis
Care teams select a patient and submit discharge instructions to generate a structured follow-up workflow.

![CareSync Medical discharge analysis](assets/discharge-analysis.webp)

### 3. Agent Activity
The activity page records agent operations, execution statuses, and details for workflow monitoring.

![CareSync Medical agent activity](assets/agent-activity.webp)

### 4. Patient Reports
Patient reports summarize workflow status, care-task progress, and agent execution outcomes.

![CareSync Medical patient reports](assets/reports.webp)

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **Database:** PostgreSQL in deployment; SQLite for local development
- **ORM:** SQLAlchemy
- **Deployment:** Render

## Live Services

| Service | Link |
|---|---|
| Web application | https://caresync-medical-frontend.onrender.com |
| Backend API | https://caresync-medical-api.onrender.com |
| API documentation | https://caresync-medical-api.onrender.com/docs |
| Backend health | https://caresync-medical-api.onrender.com/health |

## Run Locally

### 1. Backend

```bash
cd backend
python -m venv .venv
```

Activate the environment and install dependencies:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

The web application runs at `http://localhost:5173`.

## Safety and Scope

CareSync is a **care-coordination support system**, not a diagnostic or prescribing tool. It does not replace clinical judgment. Authorized healthcare professionals must review care plans and approve consequential actions. Appointment, medication, diagnostic, and reminder actions may be represented as simulated or tracked coordination tasks; a recorded agent operation does not necessarily mean an external service was booked or completed.

Use synthetic patient information for demonstrations. Do not enter identifiable patient health information into the public demo.
