import { useState, useEffect, useCallback } from 'react'
import { postSimulate } from '../api/client'
import type { TelemetryResponse, SimulateRequest } from '../api/client'
import AlertBanner from '../components/AlertBanner'
import RecommendationCard from '../components/RecommendationCard'
import ThermalLoadChart from '../components/charts/ThermalLoadChart'

type WaterAvail   = 'HIGH' | 'MEDIUM' | 'LOW'
type EnergyPrio   = 'LOW'  | 'MEDIUM' | 'HIGH'

interface SimState {
  gpu:    number
  cpu:    number
  ambient: number
  humidity: number
  water:  WaterAvail
  energy: EnergyPrio
}

const SCENARIOS: { label: string; desc: string; state: SimState }[] = [
  {
    label: 'Normal Operation',
    desc:  'GPU: 55%, Ambient: 25°C, Water: HIGH → Expected LOW/MEDIUM risk',
    state: { gpu: 55, cpu: 45, ambient: 25, humidity: 55, water: 'HIGH', energy: 'MEDIUM' },
  },
  {
    label: 'AI Workload Spike',
    desc:  'GPU: 95%, Ambient: 30°C, Water: HIGH → Expected HIGH/CRITICAL risk',
    state: { gpu: 95, cpu: 85, ambient: 30, humidity: 60, water: 'HIGH', energy: 'MEDIUM' },
  },
  {
    label: 'Water-Constrained',
    desc:  'GPU: 80%, Ambient: 28°C, Water: LOW → Water-aware recommendation',
    state: { gpu: 80, cpu: 70, ambient: 28, humidity: 58, water: 'LOW', energy: 'MEDIUM' },
  },
  {
    label: 'Hot Weather',
    desc:  'GPU: 75%, Ambient: 40°C, Water: MEDIUM → Higher cooling demand',
    state: { gpu: 75, cpu: 65, ambient: 40, humidity: 65, water: 'MEDIUM', energy: 'HIGH' },
  },
]

const RISK_CLASS: Record<string, string> = {
  LOW: 'risk-low', MEDIUM: 'risk-medium', HIGH: 'risk-high', CRITICAL: 'risk-critical',
}

export default function WhatIfSimulator() {
  const [sim, setSim] = useState<SimState>({
    gpu: 65, cpu: 55, ambient: 26, humidity: 55, water: 'HIGH', energy: 'MEDIUM',
  })
  const [result, setResult] = useState<TelemetryResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<TelemetryResponse[]>([])
  const [activeScenario, setActiveScenario] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runSimulate = useCallback(async (s: SimState) => {
    setLoading(true)
    setError(null)
    const req: SimulateRequest = {
      gpu_utilization:    s.gpu,
      cpu_utilization:    s.cpu,
      ambient_temperature: s.ambient,
      humidity:           s.humidity,
      water_availability: s.water,
      energy_priority:    s.energy,
    }
    try {
      const data = await postSimulate(req)
      setResult(data)
      setHistory(h => [...h.slice(-59), data])
    } catch (e) {
      setError('Backend unreachable — ensure the FastAPI server is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Recalculate immediately on any change
  useEffect(() => { runSimulate(sim) }, [sim, runSimulate])

  function applyScenario(idx: number) {
    setActiveScenario(idx)
    setSim(SCENARIOS[idx].state)
  }

  function handleSlider(key: keyof Pick<SimState, 'gpu' | 'cpu' | 'ambient' | 'humidity'>, val: number) {
    setActiveScenario(null)
    setSim(s => ({ ...s, [key]: val }))
  }

  function handleToggle<K extends 'water' | 'energy'>(key: K, val: SimState[K]) {
    setActiveScenario(null)
    setSim(s => ({ ...s, [key]: val }))
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">What-If Simulator</h1>
          <p className="page-sub">Adjust conditions and instantly see predicted outcomes &amp; recommendations</p>
        </div>
        <span className="badge badge-purple">Prototype Simulation</span>
      </div>

      {/* Demo Scenarios */}
      <div className="demo-bar">
        <span className="demo-label">Demo Scenarios:</span>
        {SCENARIOS.map((sc, i) => (
          <button
            key={sc.label}
            id={`scenario-${i}`}
            className={`demo-btn${activeScenario === i ? ' active' : ''}`}
            onClick={() => applyScenario(i)}
            title={sc.desc}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {error && <div className="error-banner">⚠ {error}</div>}

      <div className="simulator-layout">
        {/* Controls */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Input Parameters</span>
            {loading && <span className="badge badge-cyan" style={{ fontSize: '0.6rem' }}>Calculating…</span>}
          </div>

          <div className="slider-group">
            {/* GPU */}
            <div className="slider-row">
              <div className="slider-header">
                <span className="slider-label">GPU Utilisation</span>
                <span className="slider-value">{sim.gpu}%</span>
              </div>
              <input type="range" id="slider-gpu" min={10} max={100} step={1}
                value={sim.gpu} onChange={e => handleSlider('gpu', +e.target.value)} />
            </div>

            {/* CPU */}
            <div className="slider-row">
              <div className="slider-header">
                <span className="slider-label">CPU Utilisation</span>
                <span className="slider-value">{sim.cpu}%</span>
              </div>
              <input type="range" id="slider-cpu" min={10} max={100} step={1}
                value={sim.cpu} onChange={e => handleSlider('cpu', +e.target.value)} />
            </div>

            {/* Ambient */}
            <div className="slider-row">
              <div className="slider-header">
                <span className="slider-label">Ambient Temperature</span>
                <span className="slider-value">{sim.ambient}°C</span>
              </div>
              <input type="range" id="slider-ambient" min={15} max={45} step={1}
                value={sim.ambient} onChange={e => handleSlider('ambient', +e.target.value)} />
            </div>

            {/* Humidity */}
            <div className="slider-row">
              <div className="slider-header">
                <span className="slider-label">Humidity</span>
                <span className="slider-value">{sim.humidity}%</span>
              </div>
              <input type="range" id="slider-humidity" min={20} max={90} step={1}
                value={sim.humidity} onChange={e => handleSlider('humidity', +e.target.value)} />
            </div>

            {/* Water Availability */}
            <div className="select-row">
              <span className="select-label">Water Availability</span>
              <div className="toggle-group">
                {(['HIGH', 'MEDIUM', 'LOW'] as WaterAvail[]).map(v => (
                  <button key={v} id={`water-${v.toLowerCase()}`}
                    className={`toggle-btn${sim.water === v ? ' active' : ''}`}
                    onClick={() => handleToggle('water', v)}>{v}</button>
                ))}
              </div>
            </div>

            {/* Energy Priority */}
            <div className="select-row">
              <span className="select-label">Energy Priority</span>
              <div className="toggle-group">
                {(['LOW', 'MEDIUM', 'HIGH'] as EnergyPrio[]).map(v => (
                  <button key={v} id={`energy-${v.toLowerCase()}`}
                    className={`toggle-btn${sim.energy === v ? ' active' : ''}`}
                    onClick={() => handleToggle('energy', v)}>{v}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          {result && (
            <>
              <AlertBanner level={result.risk.level as any} explanation={result.risk.explanation} />

              {/* Water-constrained alert */}
              {sim.water === 'LOW' && (
                <div className="water-alert">
                  <span className="water-alert-icon">💧</span>
                  <div>
                    <span className="water-alert-title">Water-Constrained Scenario</span>
                    <span className="water-alert-msg">
                      Water availability is constrained. The optimisation prioritises thermal safety
                      while reducing dependence on water-intensive cooling. This is a simulated prototype result.
                    </span>
                  </div>
                </div>
              )}

              <div className="result-grid">
                <div className="result-item">
                  <div className="result-item-label">Derived Temperature</div>
                  <div className="result-item-value" style={{ color: 'var(--text-primary)' }}>
                    {result.telemetry.temperature}
                    <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: 4 }}>°C</span>
                  </div>
                </div>
                <div className="result-item">
                  <div className="result-item-label">Predicted Thermal Load</div>
                  <div className={`result-item-value ${RISK_CLASS[result.risk.level]}`}>
                    {result.prediction.predicted_thermal_load}
                    <span style={{ fontSize: '1rem', marginLeft: 4 }}>%</span>
                  </div>
                </div>
                <div className="result-item">
                  <div className="result-item-label">Thermal Risk</div>
                  <div className={`result-item-value ${RISK_CLASS[result.risk.level]}`}>
                    {result.risk.level}
                  </div>
                </div>
                <div className="result-item">
                  <div className="result-item-label">Energy (est.)</div>
                  <div className="result-item-value" style={{ color: 'var(--text-primary)' }}>
                    {result.telemetry.energy_consumption}
                    <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: 4 }}>kW</span>
                  </div>
                </div>
                <div className="result-item">
                  <div className="result-item-label">Water Use (est.)</div>
                  <div className="result-item-value" style={{ color: 'var(--text-primary)' }}>
                    {result.telemetry.water_use}
                    <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: 4 }}>L/min</span>
                  </div>
                </div>
                <div className="result-item">
                  <div className="result-item-label">Water Availability</div>
                  <div className={`result-item-value ${sim.water === 'LOW' ? 'risk-high' : sim.water === 'MEDIUM' ? 'risk-medium' : 'risk-low'}`}>
                    {sim.water}
                  </div>
                </div>
                {/* Savings results */}
                <div className="result-item" style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <div className="result-item-label">💧 Simulated Water Savings</div>
                  <div className="result-item-value" style={{ color: '#4ade80' }}>
                    {result.recommendation.water_savings_pct ?? 0}
                    <span style={{ fontSize: '1rem', color: '#4ade80', marginLeft: 4 }}>%</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>vs. conventional cooling</div>
                </div>
                <div className="result-item" style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <div className="result-item-label">⚡ Simulated Energy Savings</div>
                  <div className="result-item-value" style={{ color: '#4ade80' }}>
                    {result.recommendation.energy_savings_pct ?? 0}
                    <span style={{ fontSize: '1rem', color: '#4ade80', marginLeft: 4 }}>%</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>vs. conventional cooling</div>
                </div>
              </div>

              <RecommendationCard rec={result.recommendation} compact />

              <div style={{ marginTop: 'var(--space-5)' }}>
                <ThermalLoadChart history={history} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
