# AQUACOOL AI

> AI-Driven Cooling Optimisation for Sustainable Data Centres  
> HackFusion Prototype — Software-First

---

## The Problem

AI and HPC workloads generate rapidly increasing thermal loads in data centres. Traditional reactive cooling systems waste energy, use excessive water, and can cause hardware failures during thermal spikes. There is no intelligent, predictive layer between raw telemetry and cooling decisions.

---

## The Solution

**AQUACOOL AI** is a decision-support platform that:

1. Ingests simulated IoT telemetry (GPU/CPU utilisation, temperature, humidity, energy, water)
2. Predicts future thermal load using a machine-learning model
3. Evaluates 5 cooling strategies using a multi-objective scoring engine
4. Recommends the optimal strategy with a plain-language explanation

---

## Key Features

| Feature | Description |
|---|---|
| Live Telemetry | Correlated simulated data updates every 3 seconds |
| Thermal Load Prediction | RandomForestRegressor trained on 2,000 synthetic samples |
| Thermal Risk Engine | Transparent 4-level risk classification (LOW → CRITICAL) |
| Cooling Optimisation | Multi-objective scoring with dynamic weight adjustment |
| What-If Simulator | Instant recalculation on slider/scenario change |
| Demo Scenarios | 4 presets for hackathon demonstration |
| Analytics | Rolling buffer with trend charts and optimisation insights |
| Alert System | Colour-coded risk banners on all pages |

---

## Architecture

```
aquacool-ai/
├── backend/
│   ├── main.py            # FastAPI app + all API endpoints
│   ├── ml_model.py        # scikit-learn RandomForestRegressor
│   ├── simulation.py      # Correlated telemetry simulation engine
│   ├── cooling_engine.py  # Multi-objective strategy scoring
│   ├── analytics.py       # Rolling analytics buffer
│   └── requirements.txt
└── frontend/
    └── src/
        ├── pages/          # Dashboard, Simulator, Analytics, About
        ├── components/     # Header, KPICard, AlertBanner, Charts
        ├── api/client.ts   # Axios API layer
        └── store/          # Zustand state management
```

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Vanilla CSS (custom design system) |
| Charts | Recharts |
| State | Zustand |
| HTTP | Axios |
| Backend | Python 3.11 + FastAPI + Uvicorn |
| ML | scikit-learn (RandomForestRegressor) |
| Data | Synthetic telemetry (NumPy) |

---

## How the Prediction Model Works

A **RandomForestRegressor** is trained at backend startup on 2,000 synthetic telemetry samples generated with physics-inspired correlations:

- Higher GPU/CPU utilisation → higher temperature → higher thermal load
- Higher ambient temperature → harder to cool → higher load contribution  
- Humidity adds mild thermal resistance

**Inputs:** `gpu_util`, `cpu_util`, `temperature`, `humidity`, `ambient_temp`  
**Target:** `predicted_thermal_load` (0–100 %)

> Note: This is a prototype model trained on simulated data. It has not been validated against real data-centre telemetry.

---

## How the Optimisation Engine Works

Five conceptual cooling strategies are evaluated:

| Strategy | Thermal Eff. | Energy Eff. | Water Eff. |
|---|---|---|---|
| Conventional Air Cooling | 55% | 50% | 95% |
| High-Efficiency Air Cooling | 72% | 70% | 90% |
| Liquid Cooling | 95% | 60% | 40% |
| Hybrid Cooling | 88% | 75% | 65% |
| Low-Water Cooling Mode | 68% | 65% | 98% |

Scoring formula:

```
Score = w_thermal × thermal_efficiency × suitability
      + w_energy  × energy_efficiency
      + w_water   × water_efficiency
```

Base weights: `thermal=0.40`, `energy=0.30`, `water=0.30`

Dynamic adjustments:
- **CRITICAL risk** → +0.25 to thermal weight
- **LOW water** → +0.20 to water weight  
- **HIGH energy priority** → +0.15 to energy weight

---

## How to Run Locally

### Prerequisites
- Python 3.11+
- Node.js 20+

### 1. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The model trains automatically on first startup (~5 seconds).

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Demo Scenarios

Select from the **What-If Simulator** page:

| Scenario | GPU | Ambient | Water | Expected Result |
|---|---|---|---|---|
| Normal Operation | 55% | 25°C | HIGH | LOW/MEDIUM risk |
| AI Workload Spike | 95% | 30°C | HIGH | CRITICAL risk, Liquid/Hybrid |
| Water-Constrained | 80% | 28°C | LOW | Low-Water/Hybrid recommended |
| Hot Weather | 75% | 40°C | MEDIUM | Higher cooling demand |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/telemetry` | Advance simulation + full response |
| POST | `/api/predict` | ML prediction for arbitrary inputs |
| POST | `/api/recommend` | Cooling strategy recommendation |
| POST | `/api/simulate` | What-If simulation |
| GET | `/api/analytics` | Aggregated analytics |

---

## Important Disclaimer

The current prototype uses **synthetic/simulated telemetry**. It is designed as a **decision-support proof of concept** and does **not** directly control physical cooling equipment. No ESP32, sensors, or data-centre hardware is required. All performance values are labelled as simulated or prototype estimates.

---

## Future Scope

- Real SNMP/IPMI sensor integration
- Online model retraining as live data accumulates
- DCIM platform integration (e.g., Nlyte, Sunbird)
- Carbon-grid-aware cooling decisions
- Multi-zone rack-level thermal modelling
