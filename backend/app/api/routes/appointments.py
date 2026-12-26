
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models.patient import Patient
from app.db.models.appointment import Appointment
from app.agents.appointment_agent import AppointmentAgent


router = APIRouter(
    prefix="/api/appointments",
    tags=["Appointments"]
)

appointment_agent = AppointmentAgent()


class BookingRequest(BaseModel):
    patient_id: str
    slot_id: str = Field(min_length=1)


class BookingConfirmationRequest(BaseModel):
    request_id: str = Field(min_length=1)
    patient_id: str = Field(min_length=1)
    approved: bool


# -----------------------------------------
# SEARCH AVAILABLE APPOINTMENTS
# -----------------------------------------

@router.get("/search")
def search_appointments(
    specialty: str,
    preferred_date: str = None,
    db: Session = Depends(get_db)
):
    try:
        result = appointment_agent.find_appointments(
            specialty=specialty,
            preferred_date=preferred_date
        )

        # Hide slots that already have confirmed bookings
        booked_slots = {
            appointment.slot_id
            for appointment in db.query(Appointment).filter(
                Appointment.status == "confirmed"
            ).all()
        }

        available_slots = [
            slot
            for slot in result.get("available_slots", [])
            if slot["slot_id"] not in booked_slots
        ]

        result["available_slots"] = available_slots
        result["total_available"] = len(available_slots)

        if not available_slots:
            result["status"] = "no_slots"

        return result

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# -----------------------------------------
# PREPARE BOOKING REQUEST
# -----------------------------------------

@router.post("/prepare-booking")
def prepare_booking(
    request: BookingRequest,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.id == request.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    # Find the requested slot
    search_result = appointment_agent.find_appointments(
        specialty="cardiology"
    )

    # Search all supported specialties for the requested slot
    if not any(
        slot["slot_id"] == request.slot_id
        for slot in search_result.get("available_slots", [])
    ):
        for specialty in ["orthopedics", "general medicine"]:
            alternative = appointment_agent.find_appointments(
                specialty=specialty
            )

            if any(
                slot["slot_id"] == request.slot_id
                for slot in alternative.get("available_slots", [])
            ):
                search_result = alternative
                break

    selected_slot = next(
        (
            slot for slot in search_result.get("available_slots", [])
            if slot["slot_id"] == request.slot_id
        ),
        None
    )

    if not selected_slot:
        raise HTTPException(
            status_code=404,
            detail="Appointment slot not found or unavailable."
        )

    existing_booking = db.query(Appointment).filter(
        Appointment.slot_id == request.slot_id,
        Appointment.status.in_([
            "confirmed",
            "awaiting_patient_approval"
        ])
    ).first()

    if existing_booking:
        raise HTTPException(
            status_code=409,
            detail="This slot is already booked or awaiting approval."
        )

    appointment = Appointment(
        request_id=str(uuid4()),
        patient_id=request.patient_id,
        slot_id=selected_slot["slot_id"],
        specialty=selected_slot["specialty"],
        appointment_date=selected_slot["date"],
        appointment_time=selected_slot["time"],
        status="awaiting_patient_approval",
        simulation=True
    )

    try:
        db.add(appointment)
        db.commit()
        db.refresh(appointment)

        return {
            "request_id": appointment.request_id,
            "patient_id": appointment.patient_id,
            "slot_id": appointment.slot_id,
            "specialty": appointment.specialty,
            "date": appointment.appointment_date,
            "time": appointment.appointment_time,
            "status": appointment.status,
            "approval_required": True,
            "simulation": True
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save booking request."
        )


# -----------------------------------------
# CONFIRM OR REJECT BOOKING
# -----------------------------------------

@router.post("/confirm-booking")
def confirm_booking(
    request: BookingConfirmationRequest,
    db: Session = Depends(get_db)
):
    appointment = db.query(Appointment).filter(
        Appointment.request_id == request.request_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Booking request not found."
        )

    if appointment.patient_id != request.patient_id:
        raise HTTPException(
            status_code=403,
            detail="This booking request does not belong to this patient."
        )

    if appointment.status != "awaiting_patient_approval":
        raise HTTPException(
            status_code=400,
            detail="Booking request has already been processed."
        )

    try:
        if not request.approved:
            appointment.status = "rejected"
            db.commit()

            return {
                "status": "rejected",
                "message": "Patient did not approve booking.",
                "simulation": True
            }

        # Prevent two patients from confirming the same slot
        existing_booking = db.query(Appointment).filter(
            Appointment.slot_id == appointment.slot_id,
            Appointment.status == "confirmed",
            Appointment.id != appointment.id
        ).first()

        if existing_booking:
            appointment.status = "failed"
            db.commit()

            raise HTTPException(
                status_code=409,
                detail="This appointment slot has already been booked."
            )

        appointment.status = "confirmed"
        db.commit()
        db.refresh(appointment)

        return {
            "status": "confirmed",
            "simulation": True,
            "booking": {
                "request_id": appointment.request_id,
                "patient_id": appointment.patient_id,
                "slot_id": appointment.slot_id,
                "specialty": appointment.specialty,
                "date": appointment.appointment_date,
                "time": appointment.appointment_time,
                "status": appointment.status
            }
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to process appointment confirmation."
        )


# -----------------------------------------
# GET ALL APPOINTMENT HISTORY
# -----------------------------------------

@router.get("/history")
def get_appointment_history(
    db: Session = Depends(get_db)
):
    appointments = db.query(Appointment).order_by(
        Appointment.created_at.desc()
    ).all()

    return [
        {
            "request_id": item.request_id,
            "patient_id": item.patient_id,
            "slot_id": item.slot_id,
            "specialty": item.specialty,
            "date": item.appointment_date,
            "time": item.appointment_time,
            "status": item.status,
            "simulation": item.simulation,
            "created_at": item.created_at
        }
        for item in appointments
    ]


# -----------------------------------------
# GET PATIENT APPOINTMENT HISTORY
# -----------------------------------------

@router.get("/history/{patient_id}")
def get_patient_appointment_history(
    patient_id: str,
    db: Session = Depends(get_db)
):
    appointments = db.query(Appointment).filter(
        Appointment.patient_id == patient_id
    ).order_by(
        Appointment.created_at.desc()
    ).all()

    return [
        {
            "request_id": item.request_id,
            "patient_id": item.patient_id,
            "slot_id": item.slot_id,
            "specialty": item.specialty,
            "date": item.appointment_date,
            "time": item.appointment_time,
            "status": item.status,
            "simulation": item.simulation,
            "created_at": item.created_at
        }
        for item in appointments
    ]
