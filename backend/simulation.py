"""
simulation.py — AQUACOOL AI Live Telemetry Simulation Engine
=============================================================
Produces correlated, realistic-looking IoT telemetry via random walks.

Key correlations maintained:
  GPU utilisation → temperature, energy, water use
  Ambient temperature → cooling difficulty
  Humidity → minor thermal resistance effect
"""

import time
import math
import random
from dataclasses import dataclass, field


@dataclass
class TelemetrySnapshot:
    timestamp: float
    cpu_utilization: float      # %
    gpu_utilization: float      # %
    temperature: float          # °C  (rack inlet temp)
    humidity: float             # %
    ambient_temperature: float  # °C  (outside / CRAC inlet)
    energy_consumption: float   # kW
    water_use: float            # L/min


class SimulationEngine:
    """
    Stateful telemetry simulator.
    Call `step()` every few seconds to advance the simulation by one tick.
    Values drift slowly and react to GPU load changes.
    """

    # ── Realistic baseline values ────────────────────────────────────────────
    _GPU_BASE       = 60.0
    _CPU_BASE       = 50.0
    _TEMP_BASE      = 30.0
    _HUMIDITY_BASE  = 55.0
    _AMBIENT_BASE   = 26.0
    _ENERGY_BASE    = 600.0
    _WATER_BASE     = 15.0

    def __init__(self):
        # Current state (mutable)
        self.gpu_util       = self._GPU_BASE
        self.cpu_util       = self._CPU_BASE
        self.temperature    = self._TEMP_BASE
        self.humidity       = self._HUMIDITY_BASE
        self.ambient_temp   = self._AMBIENT_BASE
        self.energy         = self._ENERGY_BASE
        self.water_use      = self._WATER_BASE

        # Slow drift targets (change every ~30 steps)
        self._gpu_target    = self._GPU_BASE
        self._cpu_target    = self._CPU_BASE
        self._ambient_target= self._AMBIENT_BASE
        self._step_count    = 0

    # ── Internal helpers ─────────────────────────────────────────────────────

    def _drift(self, value: float, target: float, speed: float = 0.05,
               noise: float = 0.5) -> float:
        """Exponential smoothing toward target with small noise."""
        return value + speed * (target - value) + random.gauss(0, noise)

    def _clamp(self, value: float, lo: float, hi: float) -> float:
        return max(lo, min(hi, value))

    def _update_targets(self):
        """Occasionally shift the drift targets to simulate load changes."""
        if self._step_count % 20 == 0:
            self._gpu_target    = self._clamp(
                self._gpu_target + random.gauss(0, 8), 10, 100)
            self._cpu_target    = self._clamp(
                self._cpu_target + random.gauss(0, 5), 10, 100)
            self._ambient_target= self._clamp(
                self._ambient_target + random.gauss(0, 2), 15, 45)

    # ── Public API ───────────────────────────────────────────────────────────

    def step(self) -> TelemetrySnapshot:
        """Advance simulation one tick and return the new snapshot."""
        self._step_count += 1
        self._update_targets()

        # Drift GPU / CPU toward their targets
        self.gpu_util = self._clamp(
            self._drift(self.gpu_util, self._gpu_target, 0.08, 1.0), 10, 100)
        self.cpu_util = self._clamp(
            self._drift(self.cpu_util, self._cpu_target, 0.06, 0.8), 10, 100)

        # Temperature is thermally coupled to GPU load
        temp_target = 18.0 + 0.16 * self.gpu_util + 0.08 * self.cpu_util \
                      + 0.25 * self.ambient_temp
        self.temperature = self._clamp(
            self._drift(self.temperature, temp_target, 0.04, 0.3), 15, 60)

        # Humidity drifts slowly
        self.humidity = self._clamp(
            self._drift(self.humidity, 55.0, 0.02, 0.4), 20, 90)

        # Ambient temperature drifts slowly
        self.ambient_temp = self._clamp(
            self._drift(self.ambient_temp, self._ambient_target, 0.03, 0.2),
            15, 45)

        # Energy proportional to GPU + CPU load
        energy_target = 400 + 3.2 * self.gpu_util + 1.5 * self.cpu_util
        self.energy = self._clamp(
            self._drift(self.energy, energy_target, 0.07, 5.0), 300, 1200)

        # Water use proportional to heat load
        water_target = 8 + 0.18 * self.gpu_util + 0.08 * self.cpu_util \
                       + 0.04 * max(0, self.temperature - 25)
        self.water_use = self._clamp(
            self._drift(self.water_use, water_target, 0.06, 0.3), 5, 50)

        return TelemetrySnapshot(
            timestamp           = time.time(),
            cpu_utilization     = round(self.cpu_util, 1),
            gpu_utilization     = round(self.gpu_util, 1),
            temperature         = round(self.temperature, 1),
            humidity            = round(self.humidity, 1),
            ambient_temperature = round(self.ambient_temp, 1),
            energy_consumption  = round(self.energy, 1),
            water_use           = round(self.water_use, 1),
        )

    def apply_overrides(self, overrides: dict):
        """
        Force specific values (used by the What-If simulator).
        Keys: gpu_util, cpu_util, ambient_temp, humidity
        """
        if "gpu_util" in overrides:
            v = float(overrides["gpu_util"])
            self.gpu_util     = self._clamp(v, 10, 100)
            self._gpu_target  = self._clamp(v, 10, 100)
        if "cpu_util" in overrides:
            v = float(overrides["cpu_util"])
            self.cpu_util     = self._clamp(v, 10, 100)
            self._cpu_target  = self._clamp(v, 10, 100)
        if "ambient_temp" in overrides:
            v = float(overrides["ambient_temp"])
            self.ambient_temp     = self._clamp(v, 15, 45)
            self._ambient_target  = self._clamp(v, 15, 45)
        if "humidity" in overrides:
            self.humidity = self._clamp(float(overrides["humidity"]), 20, 90)
