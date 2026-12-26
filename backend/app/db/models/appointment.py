
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Appointment(Base):

    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    request_id: Mapped[str] = mapped_column(
        String(36),
        unique=True,
        nullable=False
    )

    patient_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("patients.id"),
        nullable=False
    )

    slot_id: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    specialty: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    appointment_date: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    appointment_time: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(40),
        default="awaiting_patient_approval",
        nullable=False
    )

    simulation: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )
