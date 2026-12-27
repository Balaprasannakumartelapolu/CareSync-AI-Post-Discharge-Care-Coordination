
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.user import User
from app.core.dependencies import require_role
from app.schemas.patient import PatientCreate, PatientResponse

router = APIRouter(
    prefix="/api/patients",
    tags=["Patients"]
)


@router.post("/", response_model=PatientResponse, status_code=201)
def create_patient(
    patient_data: PatientCreate,
    current_user: User = Depends(require_role("hospital")),
    db: Session = Depends(get_db)
):
    # Only an approved, active hospital can register patients.
    if (
        current_user.is_platform_admin
        or current_user.approval_status != "approved"
        or not current_user.is_active
    ):
        raise HTTPException(
            status_code=403,
            detail="An approved hospital account is required."
        )

    patient = Patient(
        name=patient_data.name,
        age=patient_data.age,
        gender=patient_data.gender,
        contact_number=patient_data.contact_number,
        hospital_name=current_user.hospital_name
    )

    db.add(patient)
    db.commit()
    db.refresh(patient)

    return patient


@router.get("/", response_model=list[PatientResponse])
def get_patients(db: Session = Depends(get_db)):
    return db.query(Patient).order_by(
        Patient.created_at.desc()
    ).all()


@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient(
    patient_id: str,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    return patient
