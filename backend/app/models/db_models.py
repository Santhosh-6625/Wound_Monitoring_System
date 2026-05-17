from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(32), default="patient")  # patient | doctor
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    assessments: Mapped[list["Assessment"]] = relationship(back_populates="user")


class Assessment(Base):
    """One wound image assessment (prediction + stored metrics)."""

    __tablename__ = "assessments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    case_name: Mapped[str] = mapped_column(String(128), default="Primary Wound")
    image_path: Mapped[str] = mapped_column(String(512))
    predicted_class: Mapped[str] = mapped_column(String(64))
    confidence: Mapped[float] = mapped_column(Float)
    severity_score: Mapped[float] = mapped_column(Float)
    probs_json: Mapped[str] = mapped_column(Text)  # JSON dict class->prob
    analysis_json: Mapped[str] = mapped_column(Text)  # JSON classical CV metrics
    shap_summary_json: Mapped[str] = mapped_column(Text, default="{}")
    heatmap_path: Mapped[str | None] = mapped_column(String(512), nullable=True)
    recommendation_en: Mapped[str] = mapped_column(Text, default="")
    recommendation_kn: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped["User"] = relationship(back_populates="assessments")
