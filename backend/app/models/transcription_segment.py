from typing import TYPE_CHECKING

from sqlalchemy import Integer, ForeignKey, Float, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.transcription import Transcription
    from app.models.speaker import Speaker


class TranscriptionSegment(Base):
    __tablename__ = "transcription_segments"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    transcription_id: Mapped[int] = mapped_column(
        ForeignKey("transcriptions.id", ondelete="CASCADE"),
        nullable=False
    )

    speaker_id: Mapped[int | None] = mapped_column(
        ForeignKey("speakers.id", ondelete="SET NULL"),
        nullable=True
    )

    start_time: Mapped[float] = mapped_column(Float, nullable=False)
    end_time: Mapped[float] = mapped_column(Float, nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)

    transcription: Mapped["Transcription"] = relationship(
        back_populates="segments"
    )

    speaker: Mapped["Speaker | None"] = relationship(
        back_populates="segments"
    )