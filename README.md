# AI-Powered Wound Monitoring and Healing Prediction System

End-to-end hackathon / portfolio project: **React + Vite + Tailwind + Framer Motion** frontend, **FastAPI + SQLite** backend, **TensorFlow MobileNetV2** classifier with **Grad-CAM + SHAP (64px proxy)**, **English + Kannada** care text, **browser TTS + optional gTTS**, and **OpenStreetMap** hospital discovery.

## Dataset note (important)

The bundled **CO2Wounds-V2** dataset provides **wound segmentation polygons**, not clinical “healing / infected” labels.  
`ml/prepare_labels.py` builds **transparent weak labels** from redness, wound area ratio, and saturation inside the polygon, then trains a CNN to learn that signal. **This is for engineering demos only** — replace with clinician-labeled data for real use.

## Repository layout

| Path | Role |
|------|------|
| `dataset/` | CO2Wounds-V2 images + `annotations/annotations.json` |
| `ml/prepare_labels.py` | STEP 1–2: CSV labels in `ml/artifacts/labels.csv` |
| `ml/train.py` | STEP 3–4: trains model → `ml/artifacts/wound_model.h5` + `wound_model.pkl` |
| `backend/app/` | FastAPI app, SQLite models, inference, SHAP helpers, OSM hospitals |
| `frontend/` | Dashboard UI |

## 1) Python environment (ML + API)

Use **Python 3.10 or 3.11** (best TensorFlow compatibility on Windows).

```powershell
cd d:\Wound_Monitoring_System
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r ml\requirements.txt
pip install -r backend\requirements.txt
```

### Beginner mistakes to avoid

- Running training **without** activating the venv → wrong packages / missing TF.
- Moving the dataset folder — update `ml/config.py` `DATASET_ROOT` if paths change.
- If you change the user table shape (e.g. name-only auth), delete `backend/wound_app.db` once so SQLite can recreate tables.

## 2) Build labels and train (STEP 1–4)

```powershell
python ml\prepare_labels.py
# Optional: shorter training for smoke test
$env:EPOCHS="5"; python ml\train.py
```

Artifacts:

- `ml/artifacts/labels.csv`
- `ml/artifacts/wound_model.h5`
- `ml/artifacts/wound_model.pkl` (metadata bundle + path to `.h5`)
- `ml/artifacts/plots/` (curves, confusion matrix, sklearn report)

Inference **loads once** at API startup. If `wound_model.h5` is missing, the API still answers `/api/predict` using a **classical-vision heuristic** (no Grad-CAM/SHAP until you train).

## 3) Run backend (STEP 5)

The Python package is `backend/app/`, so **`uvicorn` must be started with the working directory set to `backend`** (otherwise you get `ModuleNotFoundError: No module named 'app'`).

```powershell
cd d:\Wound_Monitoring_System\backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Or from anywhere:

```powershell
d:\Wound_Monitoring_System\backend\run.ps1
```

Optional: set `SECRET_KEY` in the environment (see `.env.example`).

Health check: `http://127.0.0.1:8000/api/health`

## 4) Run frontend (STEP 6)

```powershell
cd d:\Wound_Monitoring_System\frontend
npm install
npm run dev
```

Open `http://localhost:5173` — Vite proxies `/api` → FastAPI.

## Feature map (your checklist)

1. **Auth** — `/api/auth/signup`, `/api/auth/login`, JWT bearer, roles `patient` | `doctor`.
2. **Upload** — drag/drop, file picker, mobile `capture="environment"`.
3. **AI** — MobileNetV2 head; probabilities + severity scalar.
4. **Explainability** — Grad-CAM overlay + SHAP `GradientExplainer` on a 64×64 proxy network.
5. **Healing tracker** — SQLite `assessments` filtered by `case_name`; Recharts trend.
6. **CV analysis** — redness / swelling proxy / heterogeneity JSON per upload.
7. **EN + KN recommendations** — `backend/app/services/recommendations.py`.
8. **Voice** — Web Speech API (`en-US`, `kn-IN`) + `/api/tts` gTTS fallback.
9. **Hospitals** — browser geolocation + Overpass + Nominatim (no Google key).
10. **Privacy** — local SQLite + local upload folder under `backend/uploads/`.

## Production-style deployment (STEP 11 sketch)

1. Set strong `SECRET_KEY` env var (see `.env.example`).
2. Serve backend with **gunicorn + uvicorn workers** (Linux) or **hypercorn** on Windows.
3. Build frontend `npm run build` and serve `frontend/dist` via **nginx** or **Cloudflare Pages** with API URL rewritten.
4. Replace weak labels with a clinically validated dataset and re-run training.

## License / ethics

This repository includes third-party **CO2Wounds-V2** data (see dataset `annotations.json` → `licenses`).  
Do **not** present weak labels as clinical ground truth. Always show the disclaimer returned by `/api/predict`.
