# MedTransition

Autonomous post-discharge care coordination platform.

## Project structure

- `frontend/` — React + Vite user interface
- `backend/` — FastAPI API, agent orchestration, tools and persistence
- `docs/` — architecture and workflow documentation

## Safety and demo data

Use synthetic patient data only during development and demonstrations. This application supports care coordination; it does not diagnose, prescribe, or modify clinical instructions. Consequential actions require human approval.

## Setup

See `docs/SETUP.md` for the Windows 11 + VS Code setup instructions.

## Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in your own values. Never commit `.env` or API keys.
