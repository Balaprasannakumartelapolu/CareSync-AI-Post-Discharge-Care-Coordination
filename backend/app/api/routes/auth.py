
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.core.dependencies import get_current_user, require_role
from app.db.database import get_db
from app.db.models.user import User
from app.db.models.patient import Patient

from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    HospitalSetupRequest,
    HospitalRegistrationRequest,
    HospitalApprovalRequest,
    HospitalRegistrationResponse,
    PatientCredentialRequest,
    DepartmentHeadCreateRequest,
    CurrentUserResponse
)

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# -----------------------------------------
# ACCESS CONTROL HELPERS
# -----------------------------------------

def require_platform_admin(user: User):
    if not user.is_platform_admin:
        raise HTTPException(
            status_code=403,
            detail="Only the platform administrator can perform this action."
        )


def require_approved_hospital(user: User):
    if (
        user.role != "hospital"
        or user.is_platform_admin
        or user.approval_status != "approved"
        or not user.is_active
    ):
        raise HTTPException(
            status_code=403,
            detail="An approved hospital administrator account is required."
        )


# -----------------------------------------
# INITIAL PLATFORM ADMIN SETUP
# -----------------------------------------

@router.post("/setup-hospital", status_code=201)
def setup_hospital(
    request: HospitalSetupRequest,
    db: Session = Depends(get_db)
):
    if not settings.HOSPITAL_SETUP_KEY:
        raise HTTPException(
            status_code=503,
            detail="Hospital account setup is not configured."
        )

    if not secrets.compare_digest(
        request.setup_key,
        settings.HOSPITAL_SETUP_KEY
    ):
        raise HTTPException(
            status_code=403,
            detail="Invalid hospital setup key."
        )

    existing_admin = db.query(User).filter(
        User.is_platform_admin.is_(True)
    ).first()

    if existing_admin:
        raise HTTPException(
            status_code=409,
            detail="Platform administrator setup has already been completed."
        )

    email = str(request.email).strip().lower()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user = User(
        email=email,
        password_hash=hash_password(request.password),
        role="hospital",
        hospital_name="Platform Administrator",
        approval_status="approved",
        is_platform_admin=True,
        is_active=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Platform administrator account created successfully.",
        "user_id": user.id,
        "role": user.role
    }


# -----------------------------------------
# HOSPITAL REGISTRATION
# -----------------------------------------

@router.post("/register-hospital", status_code=201)
def register_hospital(
    request: HospitalRegistrationRequest,
    db: Session = Depends(get_db)
):
    email = str(request.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user = User(
        email=email,
        password_hash=hash_password(request.password),
        role="hospital",
        hospital_name=request.hospital_name.strip(),
        approval_status="pending",
        is_platform_admin=False,
        is_active=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Hospital registration submitted. Await administrator approval.",
        "user_id": user.id,
        "hospital_name": user.hospital_name,
        "approval_status": user.approval_status
    }


# -----------------------------------------
# PLATFORM ADMIN: VIEW HOSPITAL REQUESTS
# -----------------------------------------

@router.get(
    "/admin/hospital-registrations",
    response_model=list[HospitalRegistrationResponse]
)
def get_hospital_registrations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    require_platform_admin(current_user)

    hospitals = db.query(User).filter(
        User.role == "hospital",
        User.approval_status == "pending",
        User.is_platform_admin.is_(False)
    ).order_by(User.created_at.asc()).all()

    return [
        HospitalRegistrationResponse(
            user_id=hospital.id,
            hospital_name=hospital.hospital_name or "",
            email=hospital.email or "",
            approval_status=hospital.approval_status,
            created_at=hospital.created_at.isoformat()
        )
        for hospital in hospitals
    ]


# -----------------------------------------
# PLATFORM ADMIN: APPROVE OR REJECT
# -----------------------------------------

@router.patch("/admin/hospital-registrations/{user_id}")
def update_hospital_approval(
    user_id: str,
    request: HospitalApprovalRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    require_platform_admin(current_user)

    hospital = db.query(User).filter(
        User.id == user_id,
        User.role == "hospital",
        User.is_platform_admin.is_(False)
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital registration not found."
        )

    hospital.approval_status = request.approval_status
    hospital.is_active = request.approval_status == "approved"

    db.commit()
    db.refresh(hospital)

    return {
        "message": f"Hospital registration {request.approval_status}.",
        "hospital_name": hospital.hospital_name,
        "email": hospital.email,
        "approval_status": hospital.approval_status
    }


# -----------------------------------------
# HOSPITAL ADMIN: CREATE DEPARTMENT HEAD
# -----------------------------------------

@router.post("/create-department-head", status_code=201)
def create_department_head(
    request: DepartmentHeadCreateRequest,
    current_user: User = Depends(require_role("hospital")),
    db: Session = Depends(get_db)
):
    require_approved_hospital(current_user)

    email = str(request.email).strip().lower()
    password = request.password
    department = request.department_name.strip()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=409,
            detail="This email is already registered."
        )

    head = User(
        email=email,
        password_hash=hash_password(password),
        role="department_head",
        hospital_name=current_user.hospital_name,
        department_name=department,
        approval_status="approved",
        is_platform_admin=False,
        is_active=True
    )

    db.add(head)
    db.commit()
    db.refresh(head)

    return {
        "message": "Department Head account created successfully.",
        "user_id": head.id,
        "email": head.email,
        "hospital_name": head.hospital_name,
        "department_name": head.department_name,
        "role": head.role
    }


# -----------------------------------------
# LOGIN
# -----------------------------------------

@router.post("/login", response_model=LoginResponse)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):
    identifier = request.identifier.strip()

    if "@" in identifier:
        user = db.query(User).filter(
            User.email == identifier.lower()
        ).first()
    else:
        user = db.query(User).filter(
            User.patient_id == identifier,
            User.role == "patient"
        ).first()

    if (
        not user
        or not verify_password(request.password, user.password_hash)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid login credentials."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive or has been rejected."
        )

    if (
        user.role in ("hospital", "department_head")
        and user.approval_status != "approved"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your hospital registration is awaiting administrator approval."
        )

    if user.role not in ("hospital", "department_head", "patient"):
        raise HTTPException(
            status_code=403,
            detail="Unsupported account role."
        )

    if user.role == "department_head" and (
        not user.hospital_name or not user.department_name
    ):
        raise HTTPException(
            status_code=403,
            detail="Department Head account is missing its assignment."
        )

    token = create_access_token(
        user_id=user.id,
        role=user.role,
        patient_id=user.patient_id
    )

    return LoginResponse(
        access_token=token,
        role=user.role,
        user_id=user.id,
        patient_id=user.patient_id
    )


# -----------------------------------------
# HOSPITAL ADMIN: CREATE PATIENT CREDENTIALS
# -----------------------------------------

@router.post("/create-patient-credentials", status_code=201)
def create_patient_credentials(
    request: PatientCredentialRequest,
    current_user: User = Depends(require_role("hospital")),
    db: Session = Depends(get_db)
):
    require_approved_hospital(current_user)

    patient = db.query(Patient).filter(
        Patient.id == request.patient_id,
        Patient.hospital_name == current_user.hospital_name
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found in your hospital."
        )

    existing_account = db.query(User).filter(
        User.patient_id == patient.id
    ).first()

    if existing_account:
        raise HTTPException(
            status_code=409,
            detail="This patient already has a login account."
        )

    user = User(
        email=None,
        password_hash=hash_password(request.password),
        role="patient",
        patient_id=patient.id,
        hospital_name=current_user.hospital_name,
        approval_status="approved",
        is_platform_admin=False,
        is_active=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Patient login credentials created successfully.",
        "patient_id": patient.id,
        "patient_name": patient.name
    }


# -----------------------------------------
# CURRENT USER PROFILE
# -----------------------------------------

@router.get("/me", response_model=CurrentUserResponse)
def get_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient_name = None

    if current_user.patient_id:
        patient = db.query(Patient).filter(
            Patient.id == current_user.patient_id
        ).first()

        if patient:
            patient_name = patient.name

    return CurrentUserResponse(
        user_id=current_user.id,
        role=current_user.role,
        email=current_user.email,
        patient_id=current_user.patient_id,
        patient_name=patient_name,
        hospital_name=current_user.hospital_name,
        department_name=current_user.department_name,
        is_platform_admin=current_user.is_platform_admin
    )
