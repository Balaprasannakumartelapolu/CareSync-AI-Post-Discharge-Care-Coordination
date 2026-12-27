# CareSync Medical
### AI-Powered Post-Discharge Care Coordination Platform

CareSync Medical is a multi-agent healthcare coordination platform that helps care teams organize follow-up activities after a patient leaves the hospital. It converts discharge instructions into structured care tasks, routes approved tasks to specialized agents, and provides visibility into workflow progress.

## The Problem

After discharge, patients may need follow-up appointments, medication-access checks, diagnostic tests, and reminders. Coordinating these activities manually can create delays, missed follow-ups, and fragmented communication.

## The Solution

CareSync Medical brings these activities into one workspace. It analyzes discharge summaries, prepares a structured care plan, requests authorized human review, and coordinates approved follow-up tasks through specialized agents.

## Core Capabilities

- **Patient Management** – Maintain patient records and view patient profiles.
- **Discharge Analysis** – Extract follow-up instructions and relevant information from discharge summaries.
- **Care Plan Generation** – Convert extracted instructions into categorized tasks with priorities and due-date information when available.
- **Human Approval** – Let authorized staff review, approve, or reject a proposed care plan before execution.
- **Care Coordination** – Route approved tasks to appointment, medication, diagnostic, and reminder workflows.
- **Agent Activity** – View recorded agent operations, statuses, and execution details.
- **Patient Reports** – Review workflow status, care-task progress, and agent-operation summaries.

## Specialized Agents

| Agent | Responsibility |
|---|---|
| Discharge Intelligence Agent | Extracts relevant information from discharge summaries. |
| Care Planning Agent | Converts discharge information into structured follow-up tasks. |
| Appointment Agent | Handles appointment coordination workflow tasks. |
| Medication Agent | Handles medication-access coordination tasks. |
| Diagnostic Agent | Handles diagnostic-test coordination tasks. |
| Reminder Agent | Prepares reminder-related follow-up tasks. |
| Reporting Agent | Generates patient-care reports. |
| Department Coordination Agent | Reviews task coordination at department level. |
| Escalation Agent | Identifies tasks that may require escalation. |
| Department Performance Agent | Summarizes department task performance. |
| CareSync Orchestrator | Coordinates the specialized agents and workflow sequence. |

## How It Works

1. **Register or select a patient.**
2. **Submit the discharge summary** for analysis.
3. **Extract instructions and generate a care plan** with follow-up tasks.
4. **Review the proposed plan** through the human-approval module.
5. **Execute approved coordination tasks** through the relevant agents.
6. **Monitor activity and review patient reports.**

> **Human oversight and clinical safety:** CareSync Medical supports care coordination. It does not diagnose conditions, prescribe medication, or change treatment. Consequential care-plan actions require review by an authorized human. Appointment and medication actions shown in the demo may use simulation workflows; they should not be interpreted as confirmed external bookings or pharmacy transactions unless a live integration explicitly confirms them.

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

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLAlchemy, SQLite for local development, PostgreSQL for deployment |
| API Documentation | FastAPI / OpenAPI (Swagger UI) |
| Deployment | Render |

## Run Locally

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Balaprasannakumartelapolu/CareSync-AI-Post-Discharge-Care-Coordination.git
cd CareSync-AI-Post-Discharge-Care-Coordination
```

### 2. Start the backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `backend/.env` file using the variables required by your backend configuration. Do not commit credentials or secret keys.

Start the API:

```powershell
uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`  
API documentation: `http://127.0.0.1:8000/docs`

### 3. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend: `http://localhost:5173`

## Live Demo

- **Application:** https://caresync-medical-frontend.onrender.com
- **Backend API:** https://caresync-medical-api.onrender.com
- **API documentation:** https://caresync-medical-api.onrender.com/docs

The backend is hosted on a free Render instance and may take additional time to respond after a period of inactivity.


## Demo Login Credentials

Use the following demo accounts to explore CareSync Medical.

### Hospital Accounts

| Role | Email | Password |
|---|---|---|
| Demo Hospital | `demo@cityhospital.com` | DemoHospital@2026 |
| Hospital User | `balu@gmail.com` | 123456789012 |

### Patient Account

| Role | Email | Password |
|---|---|---|
| Test Patient | `testpatient@example.com` | PatientTest@2026 |

### Administrator Account

Administrator access is reserved for authorized platform management. Credentials are not publicly shared.

**Application:** https://caresync-medical-frontend.onrender.com/

**Note:** Please use synthetic patient data when exploring the application. Do not enter real patient or confidential medical information.


## Repository Structure

```text
CareSync-AI-Post-Discharge-Care-Coordination/
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   ├── api/
│   │   ├── db/
│   │   ├── schemas/
│   │   └── services/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   └── package.json
├── README.md
└── assets/
    ├── dashboard.webp
    ├── discharge-analysis.webp
    ├── agent-activity.webp
    └── reports.webp
```

## Project Status

CareSync Medical includes patient management, discharge analysis, care-plan generation, human approval, agent-coordinated workflows, activity monitoring, and patient reporting. External healthcare-system integrations should be configured and validated separately before real-world use.
