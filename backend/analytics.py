"""
analytics.py — AQUACOOL AI Analytics Aggregation
=================================================
Maintains a rolling buffer of telemetry + prediction snapshots
and computes summary statistics for the Analytics page.
"""

from collections import deque
from dataclasses import dataclass, field
from typing import Deque


@dataclass
class AnalyticsRecord:
    timestamp:          float
    gpu_utilization:    float
    cpu_utilization:    float
    temperature:        float
    predicted_load:     float
    energy_consumption: float
    water_use:          float
    strategy:           str
    water_savings_pct:  float = 0.0
    energy_savings_pct: float = 0.0
    baseline_water:     float = 0.0
    baseline_energy:    float = 0.0


class AnalyticsBuffer:
    """Rolling buffer — keeps last `maxlen` records."""

    def __init__(self, maxlen: int = 200):
        self._buf: Deque[AnalyticsRecord] = deque(maxlen=maxlen)
        self._strategy_counts: dict[str, int] = {}

    def push(self, record: AnalyticsRecord):
        self._buf.append(record)
        self._strategy_counts[record.strategy] = (
            self._strategy_counts.get(record.strategy, 0) + 1
        )

    def summary(self) -> dict:
        if not self._buf:
            return {}

        records = list(self._buf)
        n = len(records)

        avg = lambda key: round(sum(getattr(r, key) for r in records) / n, 1)
        peak = lambda key: round(max(getattr(r, key) for r in records), 1)

        # Time-series for charts (last 60 points)
        series = records[-60:]
        load_series = [
            {"time": round(r.timestamp), "value": round(r.predicted_load, 1)}
            for r in series
        ]
        energy_series = [
            {"time": round(r.timestamp), "value": round(r.energy_consumption, 1)}
            for r in series
        ]
        water_series = [
            {"time": round(r.timestamp), "value": round(r.water_use, 1)}
            for r in series
        ]

        # Strategy distribution
        total_records = sum(self._strategy_counts.values())
        strategy_dist = [
            {
                "name": name,
                "count": cnt,
                "pct": round(cnt / total_records * 100, 1),
            }
            for name, cnt in self._strategy_counts.items()
        ]

        # Simple energy trend (last 10 avg vs first 10 avg)
        if n >= 20:
            early_energy = sum(r.energy_consumption for r in records[:10]) / 10
            late_energy  = sum(r.energy_consumption for r in records[-10:]) / 10
            energy_trend = round(late_energy - early_energy, 1)
        else:
            energy_trend = 0.0

        # Savings averages
        avg_water_savings  = avg("water_savings_pct")
        avg_energy_savings = avg("energy_savings_pct")

        # Resource optimisation block (use most recent record for current values)
        latest = records[-1]
        resource_optimisation = {
            "baseline_water":    round(latest.baseline_water, 1),
            "baseline_energy":   round(latest.baseline_energy, 1),
            "optimized_water":   round(latest.water_use, 1),
            "optimized_energy":  round(latest.energy_consumption, 1),
            "water_saving_pct":  round(latest.water_savings_pct, 1),
            "energy_saving_pct": round(latest.energy_savings_pct, 1),
        }

        return {
            "sample_count":          n,
            "avg_thermal_load":      avg("predicted_load"),
            "peak_thermal_load":     peak("predicted_load"),
            "avg_gpu_util":          avg("gpu_utilization"),
            "peak_temperature":      peak("temperature"),
            "avg_energy":            avg("energy_consumption"),
            "avg_water_use":         avg("water_use"),
            "energy_trend":          energy_trend,
            "avg_water_savings_pct": avg_water_savings,
            "avg_energy_savings_pct": avg_energy_savings,
            "resource_optimisation": resource_optimisation,
            "load_series":           load_series,
            "energy_series":         energy_series,
            "water_series":          water_series,
            "strategy_distribution": strategy_dist,
            "insights": _generate_insights(records, strategy_dist, avg_water_savings, avg_energy_savings),
        }


def _generate_insights(
    records: list,
    strategy_dist: list,
    avg_water_savings: float,
    avg_energy_savings: float,
) -> list[str]:
    """Generate dynamic textual insights from the analytics buffer."""
    insights = []

    if not records:
        return insights

    loads = [r.predicted_load for r in records]
    avg_load = sum(loads) / len(loads)
    peak_load = max(loads)

    # Avg thermal load insight
    insights.append(
        f"Average thermal load is {avg_load:.1f}% "
        + ("— elevated levels detected. Consider workload scheduling." if avg_load > 70
           else "— within a manageable range for the current simulation.")
    )

    if peak_load > 85:
        insights.append(
            f"Peak thermal load reached {peak_load:.1f}% — "
            "high-load workload periods are the primary driver of cooling demand."
        )

    # Strategy pattern insight
    if strategy_dist:
        top_strategy = max(strategy_dist, key=lambda x: x["count"])
        insights.append(
            f"'{top_strategy['name']}' was the most-recommended cooling strategy "
            f"({top_strategy['pct']}% of simulation ticks), "
            "reflecting the dominant load and resource conditions."
        )

    # Water savings insight
    if avg_water_savings > 0:
        insights.append(
            f"Estimated water savings versus conventional cooling: {avg_water_savings:.1f}% "
            "(simulated estimate — prototype data only)."
        )

    # Energy savings insight
    if avg_energy_savings > 0:
        insights.append(
            f"Estimated energy savings versus conventional cooling: {avg_energy_savings:.1f}% "
            "(simulated estimate — prototype data only)."
        )

    # Water constraint pattern
    low_water_strategies = [
        "Low-Water Cooling Mode", "Hybrid Cooling", "High-Efficiency Air Cooling"
    ]
    low_water_recs = sum(
        1 for r in records if r.strategy in low_water_strategies
    )
    if low_water_recs > len(records) * 0.3:
        insights.append(
            "Water constraints increased the selection of low-water and hybrid strategies. "
            "The optimiser prioritised thermal safety while reducing water-intensive cooling."
        )

    gpu_vals = [r.gpu_utilization for r in records]
    avg_gpu = sum(gpu_vals) / len(gpu_vals)
    if avg_gpu > 75:
        insights.append(
            "High average GPU utilisation is a primary contributor to thermal load. "
            "Workload distribution or GPU throttling could reduce peak temperatures."
        )

    return insights
