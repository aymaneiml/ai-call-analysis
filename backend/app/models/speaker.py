from typing import TYPE_CHECKING

from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.call import Call
    from app.models.transcription_segment import TranscriptionSegment


class Speaker(Base):
    __tablename__ = "speakers"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    call_id: Mapped[int] = mapped_column(
        ForeignKey("calls.id", ondelete="CASCADE"),
        nullable=False
    )

    speaker_label: Mapped[str] = mapped_column(String(50), nullable=False)
    display_name: Mapped[str | None] = mapped_column(String(100), nullable=True)

    call: Mapped["Call"] = relationship(back_populates="speakers")

    segments: Mapped[list["TranscriptionSegment"]] = relationship(
        back_populates="speaker"
    )