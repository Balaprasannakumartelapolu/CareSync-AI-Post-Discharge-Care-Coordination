from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class CareWorkflow(Base):

    __tablename__ = "care_workflows"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    patient_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("patients.id"),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(50),
        default="awaiting_human_approval",
        nullable=False
    )

    discharge_data: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
        default=dict
    )

    care_plan: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
        default=dict
    )

    agent_activity: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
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