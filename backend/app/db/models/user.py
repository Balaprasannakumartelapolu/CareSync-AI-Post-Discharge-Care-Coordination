
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import (
    String,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    text
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        UniqueConstraint(
            "patient_id",
            name="uq_users_patient_id"
        ),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    email: Mapped[str | None] = mapped_column(
        String(255),
        unique=True,
        nullable=True,
        index=True
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    role: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    hospital_name: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
        index=True
    )

    department_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
        index=True
    )

    patient_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("patients.id"),
        nullable=True
    )

    approval_status: Mapped[str] = mapped_column(
        String(20),
        default="approved",
        server_default=text("'approved'"),
        nullable=False
    )

    
    is_platform_admin: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=text("true"),
        nullable=False
    )


    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
