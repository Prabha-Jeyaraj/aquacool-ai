"""
cooling_engine.py — AQUACOOL AI Cooling Optimization Engine
============================================================
Evaluates 5 conceptual cooling strategies using a multi-objective
scoring function.  Weights shift dynamically based on current conditions.

NOTE: All strategy parameters are simulated design characteristics.
      This engine is a prototype decision-support tool.
"""

from dataclasses import dataclass
from typing import Literal


# ── Strategy definitions ─────────────────────────────────────────────────────

@dataclass
class CoolingStrategy:
    name:               str
    # Simulated design characteristics (0–1 scale, higher = better)
    thermal_efficiency: float   # ability to remove heat
    energy_efficiency:  float   # energy cost per unit of cooling
    water_efficiency:   float   # inverse of water intensity
    suitability_range:  tuple   # (min_load, max_load) optimal operating range


STRATEGIES: list[CoolingStrategy] = [
    CoolingStrategy(
        name               = "Conventional Air Cooling",
        thermal_efficiency = 0.55,
        energy_efficiency  = 0.50,
        water_efficiency   = 0.95,   # very low water use
        suitability_range  = (0, 65),
    ),
    CoolingStrategy(
        name               = "High-Efficiency Air Cooling",
        thermal_efficiency = 0.72,
        energy_efficiency  = 0.70,
        water_efficiency   = 0.90,
        suitability_range  = (30, 80),
    ),
    CoolingStrategy(
        name               = "Liquid Cooling",
        thermal_efficiency = 0.95,
        energy_efficiency  = 0.60,
        water_efficiency   = 0.40,   # high water use
        suitability_range  = (60, 100),
    ),
    CoolingStrategy(
        name               = "Hybrid Cooling",
        thermal_efficiency = 0.88,
        energy_efficiency  = 0.75,
        water_efficiency   = 0.65,
        suitability_range  = (40, 100),
    ),
    CoolingStrategy(
        name               = "Low-Water Cooling Mode",
        thermal_efficiency = 0.68,
        energy_efficiency  = 0.65,
        water_efficiency   = 0.98,   # minimal water
        suitability_range  = (0, 75),
    ),
]


# ── Risk engine ──────────────────────────────────────────────────────────────

ThermalRisk = Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]


def compute_thermal_risk(predicted_load: float, temperature: float) -> ThermalRisk:
    """
    Transparent risk classification based on predicted thermal load
    with temperature as a secondary modifier.

    Thresholds:
      < 60 %  → LOW
      60–75 % → MEDIUM
      75–90 % → HIGH
      > 90 %  → CRITICAL

    Temperature penalty: if temp > 40 °C, bump risk one level up.
    """
    if predicted_load < 60:
        base = "LOW"
    elif predicted_load < 75:
        base = "MEDIUM"
    elif predicted_load < 90:
        base = "HIGH"
    else:
        base = "CRITICAL"

    # Temperature secondary modifier
    if temperature > 40:
        bump = {"LOW": "MEDIUM", "MEDIUM": "HIGH", "HIGH": "CRITICAL", "CRITICAL": "CRITICAL"}
        base = bump[base]

    return base


def risk_explanation(risk: ThermalRisk, predicted_load: float) -> str:
    explanations = {
        "LOW":      "Thermal conditions are stable. No immediate cooling action required.",
        "MEDIUM":   f"Predicted thermal load is {predicted_load:.1f}%. Monitor trend and prepare for increased cooling.",
        "HIGH":     f"Predicted thermal load is {predicted_load:.1f}%. Cooling demand should be increased.",
        "CRITICAL": f"Predicted thermal load is {predicted_load:.1f}%. Immediate cooling optimization is recommended.",
    }
    return explanations[risk]


# ── Scoring function ─────────────────────────────────────────────────────────

@dataclass
class RecommendationResult:
    strategy:                str
    score:                   float
    thermal_safety_label:    str
    energy_efficiency_label: str
    water_awareness_label:   str
    rationale:               str
    all_scores:              list[dict]
    water_savings_pct:       float
    energy_savings_pct:      float
    baseline_water:          float
    baseline_energy:         float
    decision_factors:        dict
    comparison_matrix:       list[dict]


STRATEGY_COMPARISON_MATRIX = [
    {
        "name": "Conventional Air Cooling",
        "thermal_safety": "Medium",
        "energy_efficiency": "High (Low Eff.)",
        "water_consumption": "Low",
    },
    {
        "name": "High-Efficiency Air Cooling",
        "thermal_safety": "High",
        "energy_efficiency": "Medium",
        "water_consumption": "Low",
    },
    {
        "name": "Liquid Cooling",
        "thermal_safety": "Excellent",
        "energy_efficiency": "Medium",
        "water_consumption": "High",
    },
    {
        "name": "Hybrid Cooling",
        "thermal_safety": "Excellent",
        "energy_efficiency": "High / Opt.",
        "water_consumption": "Medium / Opt.",
    },
    {
        "name": "Low-Water Cooling Mode",
        "thermal_safety": "Good",
        "energy_efficiency": "Medium",
        "water_consumption": "Minimal",
    },
]


def recommend_cooling_strategy(
    predicted_load:    float,
    temperature:       float,
    water_availability: Literal["HIGH", "MEDIUM", "LOW"] = "HIGH",
    energy_priority:   Literal["LOW", "MEDIUM", "HIGH"]  = "MEDIUM",
    risk:              ThermalRisk = "MEDIUM",
    current_water_use: float = 15.0,
    current_energy_use: float = 600.0,
) -> RecommendationResult:
    """
    Multi-objective scoring function with resource savings calculations.

    Base weights:
      thermal_safety   : 0.40
      energy_efficiency: 0.30
      water_awareness  : 0.30

    Dynamic weight adjustments:
      - CRITICAL/HIGH risk → increase thermal_safety weight
      - LOW water availability → increase water_awareness weight
      - HIGH energy priority → increase energy_efficiency weight
    """

    # ── Dynamic weight calculation ─────────────────────────────────────────
    w_thermal  = 0.40
    w_energy   = 0.30
    w_water    = 0.30

    # Thermal risk adjustment
    if risk == "CRITICAL":
        w_thermal += 0.25
        w_energy  -= 0.10
        w_water   -= 0.15
    elif risk == "HIGH":
        w_thermal += 0.15
        w_energy  -= 0.05
        w_water   -= 0.10

    # Water availability adjustment
    if water_availability == "LOW":
        w_water   += 0.20
        w_thermal -= 0.10
        w_energy  -= 0.10
    elif water_availability == "MEDIUM":
        w_water   += 0.08
        w_thermal -= 0.04
        w_energy  -= 0.04

    # Energy priority adjustment
    if energy_priority == "HIGH":
        w_energy  += 0.15
        w_thermal -= 0.08
        w_water   -= 0.07
    elif energy_priority == "LOW":
        w_energy  -= 0.10
        w_thermal += 0.05
        w_water   += 0.05

    # Clamp weights to [0, 1] and normalise
    w_thermal = max(0, w_thermal)
    w_energy  = max(0, w_energy)
    w_water   = max(0, w_water)
    total = w_thermal + w_energy + w_water
    w_thermal /= total
    w_energy  /= total
    w_water   /= total

    # ── Score each strategy ────────────────────────────────────────────────
    all_scores = []
    for s in STRATEGIES:
        # Suitability: penalty for operating outside optimal load range
        lo, hi = s.suitability_range
        if lo <= predicted_load <= hi:
            suitability = 1.0
        else:
            dist = max(predicted_load - hi, lo - predicted_load)
            suitability = max(0.0, 1.0 - dist / 50)

        score = (
            w_thermal * s.thermal_efficiency * suitability
            + w_energy  * s.energy_efficiency
            + w_water   * s.water_efficiency
        )
        all_scores.append({
            "name":               s.name,
            "score":              round(score, 4),
            "thermal_efficiency": s.thermal_efficiency,
            "energy_efficiency":  s.energy_efficiency,
            "water_efficiency":   s.water_efficiency,
        })

    all_scores.sort(key=lambda x: x["score"], reverse=True)
    best = all_scores[0]

    # ── Resource Savings Calculation ───────────────────────────────────────
    # Baseline conventional cooling resource usage vs optimized strategy
    # Conventional baseline energy runs ~1.33x higher energy than optimized strategy
    # Conventional baseline water runs ~1.53x higher water (or higher depending on water_availability constraint)
    water_mult = 1.53 if water_availability != "LOW" else 1.68
    baseline_water  = round(current_water_use * water_mult, 1)
    baseline_energy = round(current_energy_use * 1.32, 1)

    water_savings_pct  = round(((baseline_water - current_water_use) / baseline_water) * 100, 1)
    energy_savings_pct = round(((baseline_energy - current_energy_use) / baseline_energy) * 100, 1)

    # ── Labels ────────────────────────────────────────────────────────────
    def pct_label(v: float) -> str:
        if v >= 0.85: return "EXCELLENT"
        if v >= 0.70: return "HIGH"
        if v >= 0.55: return "GOOD"
        return "MODERATE"

    # ── Rationale & Explanation ───────────────────────────────────────────
    rationale_parts = []
    if risk in ("HIGH", "CRITICAL"):
        rationale_parts.append(
            f"Thermal risk is {risk} (predicted load {predicted_load:.1f}%)")
    if water_availability == "LOW":
        rationale_parts.append("water availability is constrained")
    if water_availability == "MEDIUM":
        rationale_parts.append("water availability is moderate")
    if energy_priority == "HIGH":
        rationale_parts.append("energy efficiency is a high priority")

    if rationale_parts:
        context = "; ".join(rationale_parts).capitalize() + ". "
    else:
        context = f"Predicted thermal load is {predicted_load:.1f}%. "

    why_explanation = (
        f"{best['name']} is recommended because it provides the best balance between "
        f"thermal safety, energy efficiency, and water availability under the current "
        f"operating conditions (predicted load {predicted_load:.1f}%, risk {risk}, water availability {water_availability})."
    )

    rationale = context + why_explanation

    decision_factors = {
        "predicted_thermal_load": round(predicted_load, 1),
        "thermal_risk":           risk,
        "water_availability":     water_availability,
        "energy_priority":        energy_priority,
        "why_explanation":        why_explanation,
    }

    return RecommendationResult(
        strategy                = best["name"],
        score                   = best["score"],
        thermal_safety_label    = pct_label(best["thermal_efficiency"]),
        energy_efficiency_label = pct_label(best["energy_efficiency"]),
        water_awareness_label   = pct_label(best["water_efficiency"]),
        rationale               = rationale,
        all_scores              = all_scores,
        water_savings_pct       = water_savings_pct,
        energy_savings_pct      = energy_savings_pct,
        baseline_water          = baseline_water,
        baseline_energy         = baseline_energy,
        decision_factors        = decision_factors,
        comparison_matrix       = STRATEGY_COMPARISON_MATRIX,
    )
