from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import assessments, auth, hospitals, predict, tts
from app.services.inference import predictor


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    predictor.ensure_loaded()
    yield


app = FastAPI(title="AI Wound Monitoring API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(assessments.router)
app.include_router(hospitals.router)
app.include_router(tts.router)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "model_loaded": predictor.model is not None,
        "inference_mode": "keras" if predictor.model is not None else "heuristic_fallback",
    }
