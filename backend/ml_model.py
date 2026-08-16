"""
ml_model.py — AQUACOOL AI Thermal Load Prediction Model
========================================================
Trains a RandomForestRegressor on synthetic historical telemetry data.
Inputs: gpu_util, cpu_util, temperature, humidity, ambient_temp
Target: predicted_thermal_load (0–100 %)

NOTE: This is a prototype prediction model trained on simulated data.
      It is NOT validated on real data-center telemetry.
"""

import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline


# ── Synthetic dataset generation ────────────────────────────────────────────

def _generate_training_data(n_samples: int = 2000, seed: int = 42) -> tuple:
    """
    Generate realistic synthetic telemetry samples with correlated features.

    Physics-inspired relationships:
      - Higher GPU/CPU utilisation → more heat → higher thermal load
      - Higher ambient temperature → harder to cool → higher load
      - Higher humidity → slightly higher thermal resistance
    """
    rng = np.random.default_rng(seed)

    gpu_util     = rng.uniform(10, 100, n_samples)          # %
    cpu_util     = rng.uniform(10, 100, n_samples)          # %
    ambient_temp = rng.uniform(15, 45, n_samples)           # °C
    humidity     = rng.uniform(20, 90, n_samples)           # %

    # Temperature is derived from GPU/CPU load + ambient, plus noise
    temperature  = (
        18.0
        + 0.15 * gpu_util
        + 0.08 * cpu_util
        + 0.25 * ambient_temp
        + rng.normal(0, 1.5, n_samples)
    )
    temperature  = np.clip(temperature, 15, 60)

    # Thermal load is our prediction target
    # Driven primarily by GPU, CPU, and temperature
    thermal_load = (
        0.35 * gpu_util
        + 0.20 * cpu_util
        + 0.30 * (temperature - 15) / 45 * 100   # normalised contribution
        + 0.05 * (humidity - 20) / 70 * 100
        + 0.10 * (ambient_temp - 15) / 30 * 100
        + rng.normal(0, 3, n_samples)
    )
    thermal_load = np.clip(thermal_load, 0, 100)

    X = np.column_stack([gpu_util, cpu_util, temperature, humidity, ambient_temp])
    y = thermal_load
    return X, y


# ── Model training ───────────────────────────────────────────────────────────

def build_model() -> Pipeline:
    """
    Build and train the thermal-load prediction pipeline.
    Returns a fitted sklearn Pipeline (scaler + RandomForestRegressor).
    """
    X, y = _generate_training_data()

    model = Pipeline([
        ("scaler", StandardScaler()),
        ("rf", RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1,
        )),
    ])
    model.fit(X, y)
    return model


# ── Prediction helper ────────────────────────────────────────────────────────

def predict_thermal_load(
    model: Pipeline,
    gpu_util: float,
    cpu_util: float,
    temperature: float,
    humidity: float,
    ambient_temp: float,
) -> float:
    """
    Return a predicted thermal load (%) for the given telemetry snapshot.
    Clipped to [0, 100].
    """
    X = np.array([[gpu_util, cpu_util, temperature, humidity, ambient_temp]])
    pred = model.predict(X)[0]
    return float(np.clip(pred, 0.0, 100.0))
