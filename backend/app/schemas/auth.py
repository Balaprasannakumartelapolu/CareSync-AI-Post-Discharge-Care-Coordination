
from typing import Literal

from pydantic import BaseModel, Field, EmailStr


class LoginRequest(BaseModel):
    identifier: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    patient_id: str | None = None


class HospitalSetupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    setup_key: str = Field(min_length=1)


class HospitalRegistrationRequest(BaseModel):
    hospital_name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class HospitalApprovalRequest(BaseModel):
    approval_status: Literal["approved", "rejected"]


class HospitalRegistrationResponse(BaseModel):
    user_id: str
    hospital_name: str
    email: str
    approval_status: str
    created_at: str


class PatientCredentialRequest(BaseModel):
    patient_id: str = Field(min_length=1, max_length=36)
    password: str = Field(min_length=8, max_length=128)


class DepartmentHeadCreateRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    department_name: str = Field(min_length=2, max_length=150)


class CurrentUserResponse(BaseModel):
    user_id: str
    role: str
    email: str | None = None
    patient_id: str | None = None
    patient_name: str | None = None
    hospital_name: str | None = None
    department_name: str | None = None
    is_platform_admin: bool = False


class PatientSignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    contact_number: str = Field(min_length=10, max_length=20)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ForgotPasswordRequest(BaseModel):
    identifier: str = Field(min_length=1, max_length=255)


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=1)
    new_password: str = Field(min_length=8, max_length=128)