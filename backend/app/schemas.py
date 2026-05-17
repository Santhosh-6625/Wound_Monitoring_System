from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=6)


class UserOut(BaseModel):
    id: int
    name: str
    role: str

    class Config:
        from_attributes = True


class AssessmentCreate(BaseModel):
    case_name: str = "Primary Wound"


class AssessmentOut(BaseModel):
    id: int
    case_name: str
    predicted_class: str
    confidence: float
    severity_score: float
    probs: dict
    analysis: dict
    shap: dict
    heatmap_url: Optional[str] = None
    recommendation_en: str
    recommendation_kn: str
    created_at: datetime

    class Config:
        from_attributes = True


class PredictResponse(BaseModel):
    assessment_id: int
    predicted_class: str
    confidence: float
    severity_score: float
    probabilities: dict[str, float]
    analysis: dict
    shap: dict
    heatmap_url: Optional[str] = None
    recommendation_en: str
    recommendation_kn: str
    voice_text_en: str
    voice_text_kn: str
    show_hospital_alert: bool
    disclaimer: str
