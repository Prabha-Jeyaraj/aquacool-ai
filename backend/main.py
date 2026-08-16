"""
main.py — AQUACOOL AI FastAPI Backend
======================================
Endpoints:
  GET  /api/telemetry   — current simulation snapshot + predictions
  POST /api/predict     — ML thermal-load prediction for arbitrary inputs
  POST /api/recommend   — cooling strategy recommendation
  POST /api/simulate    — what-if simulation (arbitrary overrides)
  GET  /api/analytics   — aggregated analytics from rolling buffer
  GET  /api/health      — health check
"""

import os
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ml_model import build_model, predict_thermal_load
from simulation import SimulationEngine, TelemetrySnapshot
from cooling_engine import (
    compute_thermal_risk,
    recommend_cooling_strategy,
    risk_explanation,
)
from analytics import AnalyticsBuffer, AnalyticsRecord


# ── Application state ─────────────────────────────────────────────────────────

class AppState:
    model = None
    sim: SimulationEngine = None
    buf: AnalyticsBuffer = None
    last_snapshot: TelemetrySnapshot = None
    last_predicted_load: float = 50.0


state = AppState()


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[AQUACOOL AI] Training thermal-load prediction model on synthetic data...")
    state.model   = build_model()
    state.sim     = SimulationEngine()
    state.buf     = AnalyticsBuffer(maxlen=200)
    # Prime the simulator with one step
    state.last_snapshot = state.sim.step()
    print("[AQUACOOL AI] Backend ready. Listening on http://0.0.0.0:8000")
    yield


# ── FastAPI app ───────────────────────────────────────────────────────────────

app = FastAPI(
    title       = "AQUACOOL AI API",
    description = "AI-driven cooling optimisation for data centres (prototype).",
    version     = "1.0.0",
    lifespan    = lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins  = ["*"],   # tighten in production
    allow_methods  = ["*"],
    allow_headers  = ["*"],
)


# ── Helper ────────────────────────────────────────────────────────────────────

def _full_response(snap: TelemetrySnapshot,
                   water_avail: str = "HIGH",
                   energy_prio: str = "MEDIUM") -> dict:
    """Build the standard full telemetry + prediction + recommendation payload."""

    pred_load = predict_thermal_load(
        state.model,
        snap.gpu_utilization,
        snap.cpu_utilization,
        snap.temperature,
        snap.humidity,
        snap.ambient_temperature,
    )
    state.last_predicted_load = pred_load

    risk = compute_thermal_risk(pred_load, snap.temperature)
    expl = risk_explanation(risk, pred_load)
    rec  = recommend_cooling_strategy(
        predicted_load      = pred_load,
        temperature         = snap.temperature,
        water_availability  = water_avail,    # type: ignore
        energy_priority     = energy_prio,    # type: ignore
        risk                = risk,           # type: ignore
    )

    # Push to analytics buffer
    state.buf.push(AnalyticsRecord(
        timestamp          = snap.timestamp,
        gpu_utilization    = snap.gpu_utilization,
        cpu_utilization    = snap.cpu_utilization,
        temperature        = snap.temperature,
        predicted_load     = pred_load,
        energy_consumption = snap.energy_consumption,
        water_use          = snap.water_use,
        strategy           = rec.strategy,
        water_savings_pct  = rec.water_savings_pct,
        energy_savings_pct = rec.energy_savings_pct,
        baseline_water     = rec.baseline_water,
        baseline_energy    = rec.baseline_energy,
    ))

    return {
        "telemetry": {
            "timestamp":           snap.timestamp,
            "cpu_utilization":     snap.cpu_utilization,
            "gpu_utilization":     snap.gpu_utilization,
            "temperature":         snap.temperature,
            "humidity":            snap.humidity,
            "ambient_temperature": snap.ambient_temperature,
            "energy_consumption":  snap.energy_consumption,
            "water_use":           snap.water_use,
        },
        "prediction": {
            "predicted_thermal_load": round(pred_load, 1),
            "model_note":             "Prototype prediction model — trained on synthetic data",
        },
        "risk": {
            "level":       risk,
            "explanation": expl,
        },
        "recommendation": {
            "strategy":               rec.strategy,
            "score":                  rec.score,
            "thermal_safety":         rec.thermal_safety_label,
            "energy_efficiency":      rec.energy_efficiency_label,
            "water_awareness":        rec.water_awareness_label,
            "rationale":              rec.rationale,
            "all_scores":             rec.all_scores,
            "water_savings_pct":      rec.water_savings_pct,
            "energy_savings_pct":     rec.energy_savings_pct,
            "baseline_water":         rec.baseline_water,
            "baseline_energy":        rec.baseline_energy,
            "decision_factors":       rec.decision_factors,
            "comparison_matrix":      rec.comparison_matrix,
        },
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AQUACOOL AI"}


@app.get("/api/telemetry")
def get_telemetry():
    """Advance the simulation one tick and return full payload."""
    snap = state.sim.step()
    state.last_snapshot = snap
    return _full_response(snap)


# ── Pydantic request models ───────────────────────────────────────────────────

class PredictRequest(BaseModel):
    gpu_utilization:    float = Field(..., ge=0, le=100)
    cpu_utilization:    float = Field(..., ge=0, le=100)
    temperature:        float = Field(..., ge=0, le=80)
    humidity:           float = Field(..., ge=0, le=100)
    ambient_temperature: float = Field(..., ge=0, le=60)


class RecommendRequest(BaseModel):
    predicted_load:    float = Field(..., ge=0, le=100)
    temperature:       float = Field(..., ge=0, le=80)
    water_availability: Literal["HIGH", "MEDIUM", "LOW"] = "HIGH"
    energy_priority:   Literal["LOW", "MEDIUM", "HIGH"]  = "MEDIUM"


class SimulateRequest(BaseModel):
    gpu_utilization:    float = Field(..., ge=10, le=100)
    cpu_utilization:    float = Field(..., ge=10, le=100)
    ambient_temperature: float = Field(..., ge=15, le=45)
    humidity:           float = Field(..., ge=20, le=90)
    water_availability: Literal["HIGH", "MEDIUM", "LOW"] = "HIGH"
    energy_priority:   Literal["LOW", "MEDIUM", "HIGH"]  = "MEDIUM"


# ── POST endpoints ────────────────────────────────────────────────────────────

@app.post("/api/predict")
def post_predict(req: PredictRequest):
    pred = predict_thermal_load(
        state.model,
        req.gpu_utilization,
        req.cpu_utilization,
        req.temperature,
        req.humidity,
        req.ambient_temperature,
    )
    risk = compute_thermal_risk(pred, req.temperature)
    return {
        "predicted_thermal_load": round(pred, 1),
        "thermal_risk":           risk,
        "risk_explanation":       risk_explanation(risk, pred),
        "model_note":             "Prototype prediction model — trained on synthetic data",
    }


@app.post("/api/recommend")
def post_recommend(req: RecommendRequest):
    risk = compute_thermal_risk(req.predicted_load, req.temperature)
    rec  = recommend_cooling_strategy(
        predicted_load      = req.predicted_load,
        temperature         = req.temperature,
        water_availability  = req.water_availability,
        energy_priority     = req.energy_priority,
        risk                = risk,
    )
    return {
        "strategy":               rec.strategy,
        "score":                  rec.score,
        "thermal_safety":         rec.thermal_safety_label,
        "energy_efficiency":      rec.energy_efficiency_label,
        "water_awareness":        rec.water_awareness_label,
        "rationale":              rec.rationale,
        "all_scores":             rec.all_scores,
    }


@app.post("/api/simulate")
def post_simulate(req: SimulateRequest):
    """
    What-If endpoint: override simulation values and return a full response
    without advancing the live simulation state.
    """
    # Build a synthetic snapshot from the requested values
    # Derive temperature and other values from the requested inputs
    derived_temp = (
        18.0
        + 0.16 * req.gpu_utilization
        + 0.08 * req.cpu_utilization
        + 0.25 * req.ambient_temperature
    )
    derived_temp = max(15.0, min(60.0, derived_temp))

    derived_energy = 400 + 3.2 * req.gpu_utilization + 1.5 * req.cpu_utilization
    derived_water  = 8 + 0.18 * req.gpu_utilization + 0.08 * req.cpu_utilization

    snap = TelemetrySnapshot(
        timestamp           = time.time(),
        cpu_utilization     = req.cpu_utilization,
        gpu_utilization     = req.gpu_utilization,
        temperature         = round(derived_temp, 1),
        humidity            = req.humidity,
        ambient_temperature = req.ambient_temperature,
        energy_consumption  = round(derived_energy, 1),
        water_use           = round(derived_water, 1),
    )

    return _full_response(snap, req.water_availability, req.energy_priority)


@app.get("/api/analytics")
def get_analytics():
    """Return aggregated analytics from the rolling buffer."""
    return state.buf.summary()


# ── Static SPA Serving (Production) ───────────────────────────────────────────

def _resolve_dist_dir() -> Path | None:
    base_dir = Path(__file__).resolve().parent
    candidates = [
        base_dir.parent / "frontend" / "dist",
        base_dir / "dist",
        base_dir.parent / "dist",
        Path("/app/frontend/dist"),
        Path("/app/backend/dist"),
        Path("frontend/dist").resolve(),
        Path("dist").resolve(),
    ]
    for c in candidates:
        if c.is_dir() and (c / "index.html").is_file():
            return c
    return None


dist_dir = _resolve_dist_dir()

if dist_dir:
    print(f"[AQUACOOL AI] Serving static frontend from {dist_dir}")
    assets_dir = dist_dir / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Do not intercept API paths
        if full_path == "api" or full_path.startswith("api/"):
            return FileResponse(dist_dir / "index.html", status_code=404)
        target_file = dist_dir / full_path
        if full_path and target_file.is_file():
            return FileResponse(target_file)
        return FileResponse(dist_dir / "index.html")
else:
    print("[AQUACOOL AI] WARNING: Static frontend dist directory not found. Serving API only.")

    @app.get("/")
    def root_api_fallback():
        return {
            "status": "online",
            "service": "AQUACOOL AI",
            "message": "FastAPI backend is active. API endpoints are available at /api/*",
            "endpoints": [
                "/api/health",
                "/api/telemetry",
                "/api/predict",
                "/api/recommend",
                "/api/simulate",
                "/api/analytics",
            ],
        }


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"[AQUACOOL AI] Starting Uvicorn on {host}:{port}")
    uvicorn.run("main:app", host=host, port=port, reload=False)
