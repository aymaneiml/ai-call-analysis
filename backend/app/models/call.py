
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    String,
    Integer,
    DateTime,
    ForeignKey,
    Enum as SQLAlchemyEnum,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
from app.db.session import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.transcription import Transcript
    from app.models.speaker import Speaker
    from app.models.call_analysis import CallAnalysis

class CallStatus(str, Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class Call(Base):
    __tablename__ = "calls"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    original_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    storage_key: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    content_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    status: Mapped[CallStatus] = mapped_column(
        SQLAlchemyEnum(CallStatus, name="call_status"),
        default=CallStatus.PENDING,
        nullable=False
    )

    duration_seconds: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    language: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        nullable=False
    )

    user: Mapped["User"] = relationship(
        back_populates="calls"
    )

    transcript: Mapped["Transcript | None"] = relationship(
        back_populates="call",
        uselist=False,
        cascade="all, delete-orphan"
    )

    speakers: Mapped[list["Speaker"]] = relationship(
        cascade="all, delete-orphan"
    )

    analysis: Mapped["CallAnalysis | None"] = relationship(
        back_populates="call",
        uselist=False,
        cascade="all, delete-orphan"
    )
