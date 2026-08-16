# AQUACOOL AI

> AI-Driven Cooling Optimisation for Sustainable Data Centres

AQUACOOL AI is a software-first AI decision-support prototype for predictive, resource-aware data-center cooling. It demonstrates how simulated telemetry, machine learning, and multi-objective optimisation can work together to recommend cooling strategies that balance thermal safety, energy efficiency, and water availability — moving cooling management from reactive monitoring toward predictive decision support.

🌐 **Live Application**: [https://aquacool-ai.onrender.com](https://aquacool-ai.onrender.com) *(or your deployed public HTTPS URL)*  
🔗 **API Health**: `https://aquacool-ai.onrender.com/api/health`

---

## 🎯 Problem

```
AI/HPC Workloads ↑
        ↓
Heat Generation ↑
        ↓
Cooling Demand ↑
        ↓
Energy + Water Consumption ↑
```

As AI and HPC workloads scale, thermal load in data centres rises accordingly. Most cooling systems today are reactive — they respond to heat after it builds up rather than anticipating it. This leads to inefficient energy use, unnecessary water consumption, and increased risk of thermal incidents during sudden workload spikes.

AQUACOOL AI explores what a predictive, resource-aware layer between raw telemetry and cooling decisions could look like.

---

## 💡 Solution

AQUACOOL AI is a **decision-support prototype** built around the following pipeline:

1. Simulated IoT telemetry
2. Thermal-load prediction
3. Thermal-risk assessment
4. Cooling-strategy evaluation
5. Multi-objective scoring
6. Cooling recommendation
7. Plain-language explanation
8. Dashboard visualisation

The system does not control physical infrastructure — it demonstrates the reasoning layer that could sit above such infrastructure in a future, validated deployment.

---

## ✨ At a Glance

| Capability | AQUACOOL AI |
|---|---|
| Platform | Web-based AI decision-support system |
| Domain | Data-centre cooling optimisation |
| AI/ML | Random Forest thermal-load prediction |
| Optimisation | Multi-objective cooling strategy scoring |
| Telemetry | Synthetic/simulated IoT data |
| Current Status | Functional Prototype |
| Physical Hardware | Not required |

---

## 🚀 Key Features

| Feature | Description |
|---|---|
| Live Telemetry | Correlated simulated data updates every 3 seconds |
| Thermal Load Prediction | RandomForestRegressor trained on 2,000 synthetic samples |
| Thermal Risk Engine | Transparent 4-level risk classification (LOW → CRITICAL) |
| Cooling Optimisation | Multi-objective scoring with dynamic weight adjustment |
| What-If Simulator | Instant recalculation on slider/scenario change |
| Scenario Presets | 4 presets for guided demonstration |
| Analytics | Rolling buffer with trend charts and optimisation insights |
| Alert System | Colour-coded risk banners on all pages |

---

## 🏗️ Architecture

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

- **`backend/main.py`** — FastAPI application exposing all API endpoints.
- **`backend/ml_model.py`** — Trains and serves the RandomForestRegressor thermal-load prediction model.
- **`backend/simulation.py`** — Generates correlated synthetic telemetry (GPU/CPU utilisation, temperature, humidity, ambient conditions).
- **`backend/cooling_engine.py`** — Evaluates and scores the five cooling strategies.
- **`backend/analytics.py`** — Maintains a rolling buffer for trend analytics.
- **`frontend/src/pages/`** — Dashboard, What-If Simulator, Analytics, and About views.
- **`frontend/src/components/`** — Shared UI components (headers, KPI cards, alert banners, charts).
- **`frontend/src/api/client.ts`** — Axios-based API client connecting the frontend to the backend.
- **`frontend/src/store/`** — Zustand state management.

---

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Vanilla CSS |
| Charts | Recharts |
| State | Zustand |
| HTTP | Axios |
| Backend | Python 3.11 + FastAPI + Uvicorn |
| ML | scikit-learn (RandomForestRegressor) |
| Data | Synthetic telemetry (NumPy) |

---

## 🤖 AI / ML Pipeline

```
Synthetic Telemetry
        ↓
Feature Generation
        ↓
RandomForestRegressor
        ↓
Predicted Thermal Load
        ↓
Thermal Risk Classification
        ↓
Cooling Recommendation
```

A **RandomForestRegressor** is trained at backend startup on **2,000 synthetic telemetry samples**, generated with physics-inspired correlations:

- Higher GPU/CPU utilisation → higher temperature → higher thermal load
- Higher ambient temperature → harder to cool → higher load contribution
- Humidity adds mild thermal resistance

**Inputs:** `gpu_util`, `cpu_util`, `temperature`, `humidity`, `ambient_temp`
**Target:** `predicted_thermal_load` (0–100%)

> **Note:** This is a prototype model trained on simulated data. It has not been validated against real data-centre telemetry.

---

## ❄️ Cooling Optimisation Engine

Five conceptual cooling strategies are evaluated by a **multi-objective scoring engine**:

| Strategy | Thermal Eff. | Energy Eff. | Water Eff. |
|---|---|---|---|
| Conventional Air Cooling | 55% | 50% | 95% |
| High-Efficiency Air Cooling | 72% | 70% | 90% |
| Liquid Cooling | 95% | 60% | 40% |
| Hybrid Cooling | 88% | 75% | 65% |
| Low-Water Cooling Mode | 68% | 65% | 98% |

**Scoring formula:**

```
Score = w_thermal × thermal_efficiency × suitability
      + w_energy  × energy_efficiency
      + w_water   × water_efficiency
```

**Base weights:** `thermal = 0.40`, `energy = 0.30`, `water = 0.30`

**Dynamic adjustments:**
- **CRITICAL risk** → +0.25 to thermal weight
- **LOW water** → +0.20 to water weight
- **HIGH energy priority** → +0.15 to energy weight

The strategy with the highest resulting score is returned as the recommendation. This is a rule-based, multi-objective scoring engine — not a physically validated optimisation model.

## 🔄 How It Works

```
Telemetry
    ↓
Prediction
    ↓
Risk Assessment
    ↓
Strategy Evaluation
    ↓
Optimisation
    ↓
Recommendation
    ↓
Dashboard
```

1. Simulated telemetry (GPU/CPU utilisation, temperature, humidity, energy, water) is generated.
2. The RandomForestRegressor predicts thermal load from the telemetry features.
3. The predicted load is classified into a risk level (LOW → CRITICAL).
4. Each cooling strategy is scored against thermal, energy, and water objectives.
5. Weights are dynamically adjusted based on current risk and resource conditions.
6. The highest-scoring strategy is recommended, with a plain-language explanation.
7. Results are visualised on the frontend dashboard in real time.

---

## 🧪 What-If Simulator

| Scenario | GPU | Ambient | Water | Expected Result |
|---|---:|---:|---|---|
| Normal Operation | 55% | 25°C | HIGH | LOW/MEDIUM risk |
| AI Workload Spike | 95% | 30°C | HIGH | CRITICAL risk, Liquid/Hybrid |
| Water-Constrained | 80% | 28°C | LOW | Low-Water/Hybrid recommended |
| Hot Weather | 75% | 40°C | MEDIUM | Higher cooling demand |

These are simulation scenarios used to explore how the recommendation engine responds to changing conditions. They are not real-world measured results.

---

## 📊 Analytics

The Analytics view is built on a rolling telemetry buffer and provides:

- Trend charts over recent telemetry history
- Optimisation insights derived from recommendation history
- Ongoing thermal and cooling-strategy monitoring

All analytics are derived from simulated telemetry.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/telemetry` | Advance simulation + full response |
| POST | `/api/predict` | ML prediction for arbitrary inputs |
| POST | `/api/recommend` | Cooling strategy recommendation |
| POST | `/api/simulate` | What-If simulation |
| GET | `/api/analytics` | Aggregated analytics |

---

## ⚙️ Installation

### Prerequisites

- Python 3.11+
- Node.js 20+

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The thermal-load prediction model is initialized when the backend starts.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

After starting the frontend, open the local URL displayed by Vite in the terminal.

---

## 🌐 Online / Cloud Deployment

AQUACOOL AI is production-ready for unified full-stack container deployment (React SPA + FastAPI ML engine in a single container).

### 1. Deploy on Render (Recommended - Free & 1-Click)
1. Go to [Render Dashboard](https://dashboard.render.com/) -> **New** -> **Blueprint** or **Web Service**.
2. Connect repository `https://github.com/Prabha-Jeyaraj/aquacool-ai`.
3. Render automatically detects [`render.yaml`](file:///d:/Hackathon%20projects/aquacool-ai/render.yaml) and [`Dockerfile`](file:///d:/Hackathon%20projects/aquacool-ai/Dockerfile), building the React frontend and launching the FastAPI backend with health check `/api/health`.
4. Your application will be live at `https://<your-service-name>.onrender.com`.

### 2. Deploy on Hugging Face Spaces / Koyeb / Railway
- Select **Docker** deployment and point to the repository. The multi-stage `Dockerfile` handles everything automatically.

### 3. Deploy on Firebase Hosting
```bash
npx firebase login
npx firebase init hosting
npx firebase deploy --only hosting
```

---

## 🖥️ Demo Flow

1. Open the Dashboard.
2. Observe the simulated telemetry and current thermal-risk level.
3. Open the What-If Simulator.
4. Increase GPU utilisation or ambient temperature.
5. Observe the change in predicted thermal load and risk.
6. Compare the recommended cooling strategy.
7. Open Analytics to review recent telemetry trends and optimisation insights.

---

## ⚠️ Important Disclaimer

The current prototype uses **synthetic/simulated telemetry**. It is a **decision-support proof of concept** and does **not** directly control physical cooling equipment. No sensors or data-centre hardware are required to run it. All performance, energy, and water values are simulation outputs or prototype estimates — no real-world savings, accuracy, or deployment are claimed.

---

## 🔭 Future Scope

- Real sensor/telemetry integration (e.g., SNMP/IPMI)
- Online model retraining as live data accumulates
- Integration with DCIM platforms
- Carbon-grid-aware cooling decisions
- Multi-zone, rack-level thermal modelling
- Extensive real-world validation before any production use

---

## 📌 Project Status

**Functional Prototype**

### Implemented
- Simulated telemetry generation
- RandomForestRegressor thermal-load prediction
- Thermal risk classification engine
- Multi-objective cooling strategy scoring
- What-If simulator with preset scenarios
- Analytics dashboard with rolling buffer

### Future
- Real telemetry integration
- Model retraining and validation on real-world data
- Production-grade infrastructure integration

---

## 📄 License

This project is currently intended for educational, research, portfolio, and prototype demonstration purposes. No open-source license has been specified.
