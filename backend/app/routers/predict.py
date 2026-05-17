import json
import uuid
from pathlib import Path

import cv2
import numpy as np
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import UPLOAD_DIR
from app.database import get_db
from app.deps import get_current_user
from app.models.db_models import Assessment, User
from app.schemas import PredictResponse
from app.services.explainability import (
    heatmap_to_overlay,
    make_grad_cam,
    shap_downscaled_means,
)
from app.services.inference import predictor
from app.services.recommendations import (
    build_voice_text_kn,
    get_recommendations,
    severity_from_prediction,
    should_alert_hospitals,
)
from app.services.wound_analysis import analyze_wound_bgr, estimate_wound_area_ratio

router = APIRouter(prefix="/api", tags=["predict"])


@router.post("/predict", response_model=PredictResponse)
async def predict_wound(
    file: UploadFile = File(...),
    case_name: str = Form("Primary Wound"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, detail="Please upload an image file")

    raw = await file.read()
    arr = np.asarray(bytearray(raw), dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if bgr is None:
        raise HTTPException(400, detail="Could not decode image")

    predictor.ensure_loaded()

    analysis = analyze_wound_bgr(bgr)
    analysis["estimated_wound_area_ratio"] = round(estimate_wound_area_ratio(bgr), 4)

    if predictor.model is not None:
        batch = predictor.preprocess_bgr(bgr)
        probs = predictor.predict_probs(batch)[0]
    else:
        batch = None
        probs = predictor.heuristic_probs(analysis)

    idx = int(np.argmax(probs))
    pred_class = predictor.class_names[idx]
    confidence = float(probs[idx])

    severity = severity_from_prediction(pred_class, confidence, analysis)
    rec_en, rec_kn = get_recommendations(pred_class)

    heatmap_rel = None
    heat_path: Path | None = None
    if predictor.model is not None and batch is not None:
        try:
            hm = make_grad_cam(predictor.model, batch, idx)
            overlay = heatmap_to_overlay(bgr, hm, predictor.img_size)
            user_dir = UPLOAD_DIR / str(user.id)
            user_dir.mkdir(parents=True, exist_ok=True)
            hid = uuid.uuid4().hex
            heat_path = user_dir / f"heat_{hid}.png"
            cv2.imwrite(str(heat_path), overlay)
            heatmap_rel = f"/api/heatmap/{user.id}/{heat_path.name}"
        except Exception:
            heatmap_rel = None
            heat_path = None

    shap_dict: dict = {}
    if predictor.model is not None and predictor.background_cache is not None and batch is not None:
        try:
            shap_dict = shap_downscaled_means(
                predictor.model,
                batch,
                predictor.class_names,
                predictor.background_cache,
            )
            shap_dict["description_en"] = (
                "Absolute values are scaled SHAP-style gradient attributions on a 64px "
                "copy of the image — higher means more sensitivity for that class."
            )
        except Exception as exc:  # noqa: BLE001
            shap_dict = {"error": str(exc), "description_en": "SHAP approximation unavailable."}
    else:
        shap_dict = {
            "description_en": (
                "Neural explainability is off because no trained model was found. "
                "Probabilities use a classical-vision heuristic. Run ml/train.py to enable Grad-CAM + SHAP."
            )
        }

    probs_out = {predictor.class_names[i]: float(probs[i]) for i in range(len(probs))}

    voice_en = (
        f"Prediction: {pred_class.replace('_', ' ')}. "
        f"Confidence about {round(confidence * 100)} percent. {rec_en}"
    )
    voice_kn = build_voice_text_kn(pred_class, confidence, rec_kn)

    rel_img = f"/api/upload/{user.id}/{uuid.uuid4().hex}.jpg"
    dest = UPLOAD_DIR / str(user.id) / Path(rel_img).name
    dest.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(dest), bgr)

    row = Assessment(
        user_id=user.id,
        case_name=case_name[:128],
        image_path=str(dest),
        predicted_class=pred_class,
        confidence=confidence,
        severity_score=severity,
        probs_json=json.dumps(probs_out),
        analysis_json=json.dumps(analysis),
        shap_summary_json=json.dumps(shap_dict),
        heatmap_path=str(heat_path) if heat_path else None,
        recommendation_en=rec_en,
        recommendation_kn=rec_kn,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    alert = should_alert_hospitals(pred_class, severity)

    return PredictResponse(
        assessment_id=row.id,
        predicted_class=pred_class,
        confidence=confidence,
        severity_score=severity,
        probabilities=probs_out,
        analysis=analysis,
        shap=shap_dict,
        heatmap_url=heatmap_rel,
        recommendation_en=rec_en,
        recommendation_kn=rec_kn,
        voice_text_en=voice_en,
        voice_text_kn=voice_kn,
        show_hospital_alert=alert,
        disclaimer=(
            "Educational demo only — not a medical device. "
            "Weak labels were derived from public segmentation data; "
            "do not use for clinical decisions."
            + (
                " Heuristic inference mode: no wound_model.h5 found — run ml/prepare_labels.py and ml/train.py for the neural model."
                if predictor.model is None
                else ""
            )
        ),
    )


@router.get("/heatmap/{user_id}/{filename}")
def get_heatmap(user_id: int, filename: str, user: User = Depends(get_current_user)):
    if user.id != user_id and user.role != "doctor":
        raise HTTPException(403, detail="Forbidden")
    path = UPLOAD_DIR / str(user_id) / filename
    if not path.is_file():
        raise HTTPException(404, detail="Not found")
    return FileResponse(path)


@router.get("/upload/{user_id}/{filename}")
def get_upload(user_id: int, filename: str, user: User = Depends(get_current_user)):
    if user.id != user_id and user.role != "doctor":
        raise HTTPException(403, detail="Forbidden")
    path = UPLOAD_DIR / str(user_id) / filename
    if not path.is_file():
        raise HTTPException(404, detail="Not found")
    return FileResponse(path)
