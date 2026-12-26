
from datetime import date, timedelta
from uuid import uuid4


class AppointmentTool:
    """
    Simulated appointment availability tool.

    This adapter will later be replaceable with
    a real hospital scheduling API.
    """

    def __init__(self):

        today = date.today()

        self.slots = [
            {
                "slot_id": "SLOT-001",
                "specialty": "cardiology",
                "date": str(today + timedelta(days=3)),
                "time": "10:00 AM",
                "available": True
            },
            {
                "slot_id": "SLOT-002",
                "specialty": "cardiology",
                "date": str(today + timedelta(days=5)),
                "time": "02:00 PM",
                "available": True
            },
            {
                "slot_id": "SLOT-003",
                "specialty": "orthopedics",
                "date": str(today + timedelta(days=4)),
                "time": "11:30 AM",
                "available": True
            },
            {
                "slot_id": "SLOT-004",
                "specialty": "general medicine",
                "date": str(today + timedelta(days=2)),
                "time": "09:30 AM",
                "available": True
            }
        ]

        self.booking_requests = []

    def search_slots(self, specialty, preferred_date=None):

        specialty = specialty.strip().lower()

        results = [
            slot.copy()
            for slot in self.slots
            if slot["specialty"] == specialty
            and slot["available"]
        ]

        if preferred_date:
            exact_date = [
                slot for slot in results
                if slot["date"] == str(preferred_date)
            ]

            if exact_date:
                results = exact_date

        return {
            "status": "success",
            "simulation": True,
            "specialty": specialty,
            "available_slots": results,
            "total_available": len(results)
        }

    def prepare_booking(self, patient_id, slot_id):

        slot = next(
            (
                item for item in self.slots
                if item["slot_id"] == slot_id
            ),
            None
        )

        if not slot:
            return {
                "status": "error",
                "message": "Appointment slot not found."
            }

        if not slot["available"]:
            return {
                "status": "error",
                "message": "Appointment slot is no longer available."
            }

        request = {
            "request_id": str(uuid4()),
            "patient_id": patient_id,
            "slot_id": slot_id,
            "status": "awaiting_patient_approval",
            "approval_required": True,
            "simulation": True
        }

        self.booking_requests.append(request)

        return request

    def confirm_booking(self, request_id, approved=False):

        request = next(
            (
                item for item in self.booking_requests
                if item["request_id"] == request_id
            ),
            None
        )

        if not request:
            return {
                "status": "error",
                "message": "Booking request not found."
            }

        if request["status"] != "awaiting_patient_approval":
            return {
                "status": "error",
                "message": "Request has already been processed."
            }

        if not approved:
            request["status"] = "rejected"

            return {
                "status": "rejected",
                "message": "Patient did not approve booking."
            }

        slot = next(
            item for item in self.slots
            if item["slot_id"] == request["slot_id"]
        )

        if not slot["available"]:
            request["status"] = "failed"

            return {
                "status": "error",
                "message": "Slot is no longer available."
            }

        slot["available"] = False
        request["status"] = "confirmed"

        return {
            "status": "confirmed",
            "simulation": True,
            "booking": request
        }
