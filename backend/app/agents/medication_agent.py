from app.tools.medication_tool import MedicationTool


class MedicationAgent:

    def __init__(self):
        self.tool = MedicationTool()

    def check_medicine(self, medicine_name: str):
        result = self.tool.check_availability(medicine_name)

        available_pharmacies = [
            pharmacy
            for pharmacy in result["results"]
            if pharmacy["available"]
        ]

        unavailable_pharmacies = [
            pharmacy
            for pharmacy in result["results"]
            if not pharmacy["available"]
        ]

        if available_pharmacies:
            status = "available"
            message = "Medicine availability found."
        else:
            status = "unavailable"
            message = "Medicine was not found in the checked pharmacies."

        return {
            "medicine": medicine_name,
            "status": status,
            "available_pharmacies": available_pharmacies,
            "unavailable_pharmacies": unavailable_pharmacies,
            "message": message,
            "requires_human_review": True,
            "simulation": True
        }