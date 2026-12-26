from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ApprovalRequest(Base):

    __tablename__ = "approval_requests"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    workflow_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("care_workflows.id"),
        nullable=False
    )

    task_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("care_tasks.id"),
        nullable=True
    )

    requested_action: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="pending",
        nullable=False
    )

    reviewed_by: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    decision_note: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    reviewed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )