# Local setup (Windows 11 + VS Code)

## Prerequisites

- Python 3.11 or 3.12
- Node.js 22 or newer LTS
- Git
- VS Code

## Backend

Open a terminal in the `backend` folder:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
Swagger docs: http://127.0.0.1:8000/docs

## Frontend

Open a second terminal in `frontend`:

```powershell
npm install
npm run dev
```

Frontend: http://localhost:5173

## Gemini

Add your Gemini API key to `backend/.env`. Keep the key server-side and never place it in frontend environment variables or commit it to Git.
