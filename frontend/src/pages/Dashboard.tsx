import { useEffect, useCallback } from 'react'
import { useTelemetryStore } from '../store/telemetryStore'
import { fetchTelemetry } from '../api/client'
import KPICard from '../components/KPICard'
import AlertBanner from '../components/AlertBanner'
import RecommendationCard from '../components/RecommendationCard'
import ThermalLoadChart from '../components/charts/ThermalLoadChart'
import GpuTempChart from '../components/charts/GpuTempChart'
import StrategyComparisonChart from '../components/charts/StrategyComparisonChart'
import ResourceTrendChart from '../components/charts/ResourceTrendChart'

const RISK_CLASS: Record<string, string> = {
  LOW:      'risk-low',
  MEDIUM:   'risk-medium',
  HIGH:     'risk-high',
  CRITICAL: 'risk-critical',
}

export default function Dashboard() {
  const { latest, history, backendOnline, setLatest, setBackendOnline } = useTelemetryStore()

  const poll = useCallback(async () => {
    try {
      const data = await fetchTelemetry()
      setLatest(data)
      setBackendOnline(true)
    } catch {
      setBackendOnline(false)
    }
  }, [setLatest, setBackendOnline])

  useEffect(() => {
    poll()
    const id = setInterval(poll, 3000)
    return () => clearInterval(id)
  }, [poll])

  if (!latest) {
    return (
      <div className="page-content">
        {!backendOnline && (
          <div className="error-banner">
            ⚠ Backend unreachable — ensure the FastAPI server is running on port 8000.
          </div>
        )}
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Connecting to AQUACOOL AI backend…</p>
        </div>
      </div>
    )
  }

  const { telemetry: t, prediction: p, risk: r, recommendation: rec } = latest

  const isWaterConstrained = rec.decision_factors?.water_availability === 'LOW'

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Operations Dashboard</h1>
          <p className="page-sub">Live simulated telemetry &amp; cooling intelligence</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <span className="live-badge">
            <span className="live-dot" />
            Live Simulation
          </span>
          <span className="badge badge-cyan" style={{ fontSize: '0.6rem' }}>Simulated Telemetry</span>
          {!backendOnline && (
            <span className="badge badge-red">Backend Offline</span>
          )}
        </div>
      </div>

      {/* Alert */}
      <AlertBanner level={r.level as any} explanation={r.explanation} />

      {/* Water-constrained notice */}
      {isWaterConstrained && (
        <div className="water-alert">
          <span className="water-alert-icon">💧</span>
          <div>
            <span className="water-alert-title">Water-Constrained Mode Active</span>
            <span className="water-alert-msg">
              Water availability is constrained. The optimisation prioritises thermal safety
              while reducing dependence on water-intensive cooling. Simulated prototype result.
            </span>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="kpi-grid">
        <KPICard label="GPU Utilisation"       value={t.gpu_utilization}           unit="%" icon="⚡" />
        <KPICard label="CPU Utilisation"       value={t.cpu_utilization}           unit="%" icon="🖥" />
        <KPICard label="Temperature"           value={t.temperature}               unit=" °C" icon="🌡" />
        <KPICard
          label="Predicted Thermal Load"
          value={p.predicted_thermal_load}
          unit="%"
          icon="📈"
          riskClass={RISK_CLASS[r.level]}
        />
        <KPICard label="Energy Consumption"   value={t.energy_consumption}        unit=" kW" icon="⚡" />
        <KPICard label="Water Use"            value={t.water_use}                 unit=" L/min" icon="💧" />
        <KPICard
          label="Water Savings"
          value={`${rec.water_savings_pct ?? 0}`}
          unit="%"
          icon="💧"
          savings
          sub="Simulated water savings"
          sublabel="vs. conventional cooling"
        />
        <KPICard
          label="Est. Energy Savings"
          value={`${rec.energy_savings_pct ?? 0}`}
          unit="%"
          icon="⚡"
          savings
          sub="Simulated estimate"
          sublabel="vs. conventional cooling"
        />
      </div>

      {/* Thermal Risk card + Rec card */}
      <div className="dashboard-grid" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Thermal Risk Engine</span>
            <span
              className={`badge badge-${r.level === 'LOW' ? 'green' : r.level === 'MEDIUM' ? 'amber' : r.level === 'HIGH' ? 'orange' : 'red'}`}
            >
              <span className="badge-dot pulse" style={{ background: 'currentColor' }} />
              {r.level}
            </span>
          </div>
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.09em', fontWeight: 600, marginBottom: 4 }}>
                  Current Temp
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {t.temperature}<span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: 2 }}>°C</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.09em', fontWeight: 600, marginBottom: 4 }}>
                  Predicted Load (10 min)
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {p.predicted_thermal_load}<span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: 2 }}>%</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
            {[
              { label: 'Humidity',     value: `${t.humidity}%` },
              { label: 'Ambient Temp', value: `${t.ambient_temperature}°C` },
              { label: 'Cooling Demand', value: r.level },
            ].map(m => (
              <div key={m.label} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.09em', fontWeight: 600, marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 700 }}>{m.value}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 'var(--space-2)', fontStyle: 'italic' }}>
            {p.model_note}
          </div>
        </div>

        <RecommendationCard rec={rec} compact />
      </div>

      {/* Charts */}
      <div className="section-title">
        <span className="dot" />
        Live Telemetry Charts
      </div>

      <div className="dashboard-grid">
        <ThermalLoadChart history={history} />
        <GpuTempChart history={history} />
      </div>
      <div className="dashboard-grid">
        <ResourceTrendChart history={history} />
        <StrategyComparisonChart />
      </div>
    </div>
  )
}
