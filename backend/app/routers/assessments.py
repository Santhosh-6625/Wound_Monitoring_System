import json

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_doctor
from app.models.db_models import Assessment, User

router = APIRouter(prefix="/api/assessments", tags=["assessments"])


@router.get("")
def list_my_assessments(
    case_name: str | None = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Assessment).filter(Assessment.user_id == user.id)
    if case_name:
        q = q.filter(Assessment.case_name == case_name)
    rows = q.order_by(Assessment.created_at.desc()).limit(200).all()
    return [
        {
            "id": r.id,
            "case_name": r.case_name,
            "predicted_class": r.predicted_class,
            "confidence": r.confidence,
            "severity_score": r.severity_score,
            "probs": json.loads(r.probs_json),
            "analysis": json.loads(r.analysis_json),
            "shap": json.loads(r.shap_summary_json or "{}"),
            "recommendation_en": r.recommendation_en,
            "recommendation_kn": r.recommendation_kn,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.get("/doctor/all")
def list_all_for_doctor(
    db: Session = Depends(get_db),
    user: User = Depends(require_doctor),
):
    rows = db.query(Assessment).order_by(Assessment.created_at.desc()).limit(500).all()
    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "case_name": r.case_name,
            "predicted_class": r.predicted_class,
            "confidence": r.confidence,
            "severity_score": r.severity_score,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]
