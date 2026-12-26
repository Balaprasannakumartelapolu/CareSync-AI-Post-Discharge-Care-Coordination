class MedicationTool:

    def __init__(self):
        self.pharmacies = [
            {
                "pharmacy_id": "PH001",
                "name": "City Care Pharmacy",
                "medicines": {
                    "paracetamol": 50,
                    "metformin": 20,
                    "amoxicillin": 0,
                    "atorvastatin": 15
                }
            },
            {
                "pharmacy_id": "PH002",
                "name": "HealthPlus Pharmacy",
                "medicines": {
                    "paracetamol": 30,
                    "metformin": 0,
                    "amoxicillin": 12,
                    "atorvastatin": 8
                }
            },
            {
                "pharmacy_id": "PH003",
                "name": "Community Medical Store",
                "medicines": {
                    "paracetamol": 0,
                    "metformin": 15,
                    "amoxicillin": 5,
                    "atorvastatin": 0
                }
            }
        ]

    def check_availability(self, medicine_name: str):
        medicine = medicine_name.strip().lower()
        results = []

        for pharmacy in self.pharmacies:
            quantity = pharmacy["medicines"].get(medicine, 0)

            results.append({
                "pharmacy_id": pharmacy["pharmacy_id"],
                "pharmacy_name": pharmacy["name"],
                "medicine": medicine_name,
                "available_quantity": quantity,
                "available": quantity > 0
            })

        return {
            "medicine": medicine_name,
            "pharmacies_checked": len(results),
            "results": results,
            "simulation": True
        }