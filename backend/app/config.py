"""
Application configuration. Uses environment variables with sensible defaults.
"""
import os
from pathlib import Path

# backend/app/config.py → parents: app, backend, ROOT
ROOT_DIR = Path(__file__).resolve().parent.parent.parent

ML_ARTIFACTS = ROOT_DIR / "ml" / "artifacts"
MODEL_H5 = ML_ARTIFACTS / "wound_model.h5"
MODEL_PKL = ML_ARTIFACTS / "wound_model.pkl"
UPLOAD_DIR = ROOT_DIR / "backend" / "uploads"
DATABASE_URL = f"sqlite:///{ROOT_DIR / 'backend' / 'wound_app.db'}"

SECRET_KEY = os.environ.get("SECRET_KEY", "dev-insecure-change-me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

# Nominatim requires identifying User-Agent
NOMINATIM_UA = "WoundMonitoringHackathon/1.0 (educational)"
