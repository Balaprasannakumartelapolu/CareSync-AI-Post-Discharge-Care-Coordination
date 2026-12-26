from app.tools.appointment_tool import AppointmentTool


class AppointmentAgent:
    def __init__(self):
        self.tool = AppointmentTool()

    def find_appointments(self, specialty: str, preferred_date: str = None):
        result = self.tool.search_slots(
            specialty=specialty,
            preferred_date=preferred_date
        )

        slots = result.get("available_slots", [])

        if preferred_date:
            matching_slots = [
                slot for slot in slots
                if slot.get("date") == preferred_date
            ]

            if matching_slots:
                return {
                    "status": "slots_found",
                    "requested_date": preferred_date,
                    "available_slots": matching_slots,
                    "replanned": False,
                    "simulation": True
                }

            return {
                "status": "alternatives_found",
                "requested_date": preferred_date,
                "available_slots": slots,
                "replanned": True,
                "message": (
                    "No appointment was found for the preferred date. "
                    "Alternative dates are suggested."
                ),
                "simulation": True
            }

        return {
            "status": "slots_found" if slots else "no_slots",
            "available_slots": slots,
            "replanned": False,
            "simulation": True
        }

    def prepare_booking(self, patient_id: str, slot_id: str):
        return self.tool.prepare_booking(
            patient_id=patient_id,
            slot_id=slot_id
        )