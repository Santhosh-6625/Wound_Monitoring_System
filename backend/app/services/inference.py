"""Loads Keras weights once, or uses a built-in heuristic when no model file exists."""
from __future__ import annotations

from pathlib import Path

import cv2
import joblib
import numpy as np
from tensorflow import keras
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

from app.config import MODEL_H5, MODEL_PKL


class WoundPredictor:
    """
    If `ml/artifacts/wound_model.h5` is missing (user has not trained yet), we still
    return a stable 4-way probability vector from classical CV cues so the dashboard works.
    """

    def __init__(self):
        self.model: keras.Model | None = None
        self.using_fallback: bool = False
        self.class_names: list[str] = [
            "Healing",
            "Stable",
            "Worsening",
            "Possibly_Infected",
        ]
        self.img_size = (224, 224)
        self.background_cache: np.ndarray | None = None

    def load(self) -> None:
        if self.model is not None:
            return

        path: Path = MODEL_H5
        if MODEL_PKL.is_file():
            try:
                meta = joblib.load(MODEL_PKL)
                self.class_names = list(meta.get("class_names", self.class_names))
                self.img_size = tuple(meta.get("img_size", (224, 224)))
                cand = Path(meta.get("keras_model_path", MODEL_H5))
                if cand.is_file():
                    path = cand
            except Exception:
                path = MODEL_H5

        if not path.is_file():
            self.model = None
            self.using_fallback = True
            self.background_cache = None
            return

        try:
            self.model = keras.models.load_model(path, compile=False)
            h, w = self.img_size
            neutral = np.zeros((16, h, w, 3), dtype=np.float32)
            self.background_cache = preprocess_input(neutral)
            self.using_fallback = False
        except Exception:
            self.model = None
            self.background_cache = None
            self.using_fallback = True

    @staticmethod
    def heuristic_probs(analysis: dict) -> np.ndarray:
        """
        Map redness / area / tissue cues to a softmax over the four stages (demo only).
        Mirrors the spirit of ml/prepare_labels risk score without needing a mask.
        """
        r = float(analysis.get("redness_ratio", 0))
        a = float(analysis.get("estimated_wound_area_ratio", 0.05))
        d = float(analysis.get("dark_tissue_ratio", 0))
        s = float(analysis.get("swelling_proxy", 0))
        het = float(analysis.get("tissue_heterogeneity", 0))

        risk = (
            2.2 * r
            + 1.35 * min(a * 4.0, 1.25)
            + 0.55 * d
            + 0.012 * s
            + 0.008 * het
        )
        risk = float(np.clip(risk, 0.12, 1.45))

        centers = np.array([0.30, 0.50, 0.72, 0.96], dtype=np.float64)
        logits = -8.0 * (risk - centers) ** 2
        logits -= logits.max()
        e = np.exp(logits)
        return (e / np.sum(e)).astype(np.float64)

    def preprocess_bgr(self, bgr: np.ndarray) -> np.ndarray:
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        resized = cv2.resize(rgb, self.img_size[::-1], interpolation=cv2.INTER_AREA)
        x = resized.astype(np.float32)
        x = np.expand_dims(x, 0)
        return preprocess_input(x)

    def predict_probs(self, batch: np.ndarray) -> np.ndarray:
        assert self.model is not None
        return self.model.predict(batch, verbose=0)

    def ensure_loaded(self) -> None:
        if self.model is not None:
            return
        if MODEL_H5.is_file():
            self.using_fallback = False
        self.load()


predictor = WoundPredictor()

