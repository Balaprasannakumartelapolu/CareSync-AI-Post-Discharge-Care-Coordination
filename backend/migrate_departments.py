
import sqlite3
import shutil
from pathlib import Path
from datetime import datetime

DB_PATH = Path(__file__).resolve().parent / "caresync.db"

if not DB_PATH.exists():
    raise FileNotFoundError(f"Database not found: {DB_PATH}")

# Create a fresh backup before changing anything.
backup_path = DB_PATH.with_name(
    f"caresync_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.db"
)
shutil.copy2(DB_PATH, backup_path)
print(f"Backup created: {backup_path}")

connection = sqlite3.connect(DB_PATH)

try:
    cursor = connection.cursor()

    migrations = {
        "patients": {
            "hospital_name": "VARCHAR(255)",
            "department_name": "VARCHAR(150)",
        },
        "users": {
            "department_name": "VARCHAR(150)",
        },
    }

    for table, columns in migrations.items():
        existing = {
            row[1]
            for row in cursor.execute(
                f"PRAGMA table_info({table})"
            ).fetchall()
        }

        if not existing:
            raise RuntimeError(
                f"Table '{table}' does not exist. Migration stopped."
            )

        for column, data_type in columns.items():
            if column not in existing:
                cursor.execute(
                    f"ALTER TABLE {table} "
                    f"ADD COLUMN {column} {data_type}"
                )
                print(f"Added {table}.{column}")
            else:
                print(f"Already exists: {table}.{column}")

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS
        ix_patients_hospital_name
        ON patients(hospital_name)
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS
        ix_patients_department_name
        ON patients(department_name)
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS
        ix_users_hospital_name
        ON users(hospital_name)
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS
        ix_users_department_name
        ON users(department_name)
    """)

    connection.commit()
    print("\nDepartment migration completed successfully.")

except Exception:
    connection.rollback()
    raise

finally:
    connection.close()
