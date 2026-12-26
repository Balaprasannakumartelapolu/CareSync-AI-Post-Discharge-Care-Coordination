# CareSync Medical
### AI-Powered Post-Discharge Care Coordination Platform

**CareSync Medical** is an AI-powered healthcare coordination platform that uses multiple specialized AI agents to streamline patient care after hospital discharge.

## Problem Statement

After hospital discharge, patients often require follow-up appointments, medication coordination, diagnostic tests and regular reminders. Managing these activities manually can lead to missed follow-ups, delays and fragmented communication between healthcare teams.

## Our Solution

CareSync Medical provides a centralized platform where AI agents collaborate to analyze discharge summaries, generate care plans, coordinate follow-up activities and monitor patient workflows, with human approval for important actions.

## Key Features

- **AI Discharge Analysis:** Extracts relevant information from patient discharge summaries.
- **Automated Care Planning:** Generates structured care plans and actionable tasks.
- **Multi-Agent Coordination:** Uses specialized AI agents for different healthcare coordination activities.
- **Human-in-the-Loop Approval:** Allows authorized staff to review and approve important actions.
- **Appointment Coordination:** Prepares and tracks follow-up appointment requests.
- **Medication Coordination:** Checks medicine availability.
- **Diagnostic Tracking:** Monitors recommended diagnostic activities.
- **Smart Reminders:** Prepares and tracks patient follow-up reminders.
- **Escalation and Monitoring:** Identifies overdue tasks and coordination issues.
- **Reports and Agent Logs:** Provides workflow visibility and activity tracking.

## AI Agents

| Agent | Responsibility |
|---|---|
| Discharge Agent | Analyzes discharge summaries. |
| Care Planning Agent | Generates care plans and tasks. |
| Appointment Agent | Coordinates appointments. |
| Medication Agent | Checks medicine availability. |
| Diagnostic Agent | Tracks diagnostic tests. |
| Reminder Agent | Manages follow-up reminders. |
| Reporting Agent | Generates reports. |
| Department Coordination Agent | Supports department coordination. |
| Escalation Agent | Identifies unresolved tasks. |
| Department Performance Agent | Monitors department performance. |

A central **AI Orchestrator** coordinates these agents and manages their workflows.

## Technology Stack

- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **AI:** Google Gemini API
- **Database:** PostgreSQL, SQLite
- **ORM:** SQLAlchemy
- **Authentication:** JWT, Argon2
- **Deployment:** Render
- **Version Control:** Git, GitHub

## Architecture

```mermaid
flowchart TD
    A[Hospital Staff] --> B[CareSync Medical]
    B --> C[FastAPI Backend]
    C --> D[AI Orchestrator]
    D --> E[Discharge Agent]
    E --> F[Care Planning Agent]
    F --> G[Specialized AI Agents]
    G --> H[Care Coordination Tasks]
    H --> I[Human Approval]
    I --> J[Workflow Execution]
    J --> K[(Database)]
    J --> L[Reports and Monitoring]
```

## Live Application

- **Frontend:** https://caresync-medical-frontend.onrender.com
- **Backend API:** https://caresync-medical-api.onrender.com
- **API Documentation:** https://caresync-medical-api.onrender.com/docs

## Run Locally

**1. Clone the repository**

```bash
git clone https://github.com/Balaprasannakumartelapolu/CareSync-AI-Post-Discharge-Care-Coordination.git
cd CareSync-AI-Post-Discharge-Care-Coordination
```

**2. Start the backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Configure the backend `.env` file with the required database, Gemini API and security settings.

**3. Start the frontend**

```bash
cd frontend
npm install
npm run dev
```

Configure `VITE_API_BASE_URL=http://127.0.0.1:8000` in the frontend `.env` file.

## Safety and Human Oversight

CareSync Medical supports healthcare coordination and does not replace medical professionals. Important actions require appropriate human oversight. Appointment, pharmacy inventory and notification workflows in the demonstration may use simulated data and are not representations of live external integrations.

## Future Scope

- Hospital information system integration.
- Real-time pharmacy inventory connectivity.
- Live appointment booking.
- Secure multi-hospital data management.
- Advanced predictive analytics and patient monitoring.

## Project Information

**Project Name:** CareSync Medical  
**Developer:** Balaprasanna Kumar Telapolu  
**Category:** Agentic AI in Healthcare  
**Repository:** [GitHub Repository](https://github.com/Balaprasannakumartelapolu/CareSync-AI-Post-Discharge-Care-Coordination)

**Better coordination. Connected care. Supported recovery.**
