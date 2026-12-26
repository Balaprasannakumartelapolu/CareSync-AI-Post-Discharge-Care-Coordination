# MedTransition architecture

React frontend -> FastAPI backend -> workflow orchestrator -> specialized agents and tools.

The orchestrator coordinates document extraction, care-plan drafting, appointment coordination, medication availability checks, diagnostic task tracking, reminders, verification and reporting.

Human approval is required before external or consequential actions. Tool adapters must clearly distinguish simulated demo operations from real integrations.
