import { useEffect, useCallback, useState } from 'react'
import { useTelemetryStore } from '../store/telemetryStore'
import { fetchAnalytics } from '../api/client'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
} from 'recharts'

const STRATEGY_COLOURS = [
  '#00d2ff', '#a78bfa', '#f97316', '#22c55e', '#f59e0b',
]

export default function Analytics() {
  const { analytics, setAnalytics } = useTelemetryStore()
  const [loading, setLoading] = useState(!analytics)
  const [error, setError]   = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await fetchAnalytics()
      setAnalytics(data)
      setError(null)
    } catch {
      setError('Backend unreachable — start the FastAPI server on port 8000.')
    } finally {
      setLoading(false)
    }
  }, [setAnalytics])

  useEffect(() => { load(); const id = setInterval(load, 5000); return () => clearInterval(id) }, [load])

  if (loading) {
    return (
      <div className="page-content">
        <div className="loading-state"><div className="loading-spinner" /><p>Loading analytics…</p></div>
      </div>
    )
  }

  if (error || !analytics || analytics.sample_count === 0) {
    return (
      <div className="page-content">
        {error && <div className="error-banner">⚠ {error}</div>}
        <div className="loading-state">
          <p>No analytics data yet — visit the Dashboard first to accumulate telemetry.</p>
        </div>
      </div>
    )
  }

  const a = analytics
  const ro = a.resource_optimisation

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Aggregated insights from {a.sample_count} simulation ticks</p>
        </div>
        <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>Simulated Data</span>
      </div>

      {/* Summary stats */}
      <div className="analytics-stats">
        <div className="stat-card">
          <div className="stat-label">Avg Thermal Load</div>
          <div className="stat-value">{a.avg_thermal_load}%</div>
          <div className="stat-sub">Prototype estimate</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Peak Thermal Load</div>
          <div className="stat-value">{a.peak_thermal_load}%</div>
          <div className="stat-sub">Session peak</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg GPU Utilisation</div>
          <div className="stat-value">{a.avg_gpu_util}%</div>
          <div className="stat-sub">Simulated</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Peak Temperature</div>
          <div className="stat-value">{a.peak_temperature}°C</div>
          <div className="stat-sub">Session peak</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Energy</div>
          <div className="stat-value">{a.avg_energy} kW</div>
          <div className="stat-sub">Simulated</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Water Use</div>
          <div className="stat-value">{a.avg_water_use} L/min</div>
          <div className="stat-sub">Simulated</div>
        </div>
        <div className="stat-card" style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)' }}>
          <div className="stat-label">💧 Water Savings</div>
          <div className="stat-value" style={{ color: '#4ade80' }}>{a.avg_water_savings_pct ?? 0}%</div>
          <div className="stat-sub">Simulated avg. vs. conventional</div>
        </div>
        <div className="stat-card" style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)' }}>
          <div className="stat-label">⚡ Energy Savings</div>
          <div className="stat-value" style={{ color: '#4ade80' }}>{a.avg_energy_savings_pct ?? 0}%</div>
          <div className="stat-sub">Simulated avg. vs. conventional</div>
        </div>
      </div>

      {/* Resource Optimisation */}
      {ro && (
        <>
          <div className="section-title mt-4"><span className="dot" />Resource Optimisation</div>
          <div style={{ marginBottom: 'var(--space-2)', fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            SIMULATED COMPARISON — prototype data only
          </div>
          <div className="resource-optim-grid mb-6">
            <div className="resource-optim-card">
              <div className="resource-optim-header">Baseline Cooling (Conventional)</div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">💧 Water</span>
                <span className="resource-optim-value">{ro.baseline_water} L/min</span>
              </div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">⚡ Energy</span>
                <span className="resource-optim-value">{ro.baseline_energy} kW</span>
              </div>
            </div>
            <div className="resource-optim-card">
              <div className="resource-optim-header">AI Optimised Cooling</div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">💧 Water</span>
                <span className="resource-optim-value">{ro.optimized_water} L/min</span>
              </div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">⚡ Energy</span>
                <span className="resource-optim-value">{ro.optimized_energy} kW</span>
              </div>
            </div>
            <div className="resource-optim-card improvement">
              <div className="resource-optim-header">Estimated Improvement</div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">💧 Water</span>
                <span className="resource-optim-value saving">{ro.water_saving_pct}% ↓</span>
              </div>
              <div className="resource-optim-row">
                <span className="resource-optim-label">⚡ Energy</span>
                <span className="resource-optim-value saving">{ro.energy_saving_pct}% ↓</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Thermal Load Trend */}
      <div className="section-title"><span className="dot" />Thermal Load Trend</div>
      <div className="card mb-6">
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={a.load_series} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d2ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d2ff" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#4a7a9b' }} tickFormatter={() => ''} />
              <YAxis tick={{ fontSize: 11, fill: '#4a7a9b' }} domain={[0, 100]} unit="%" />
              <Tooltip
                contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => [`${v}%`, 'Predicted Load']}
              />
              <Area type="monotone" dataKey="value" stroke="#00d2ff" fill="url(#loadGrad)" strokeWidth={2} name="Thermal Load (%)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Energy & Water Trend */}
        <div className="card">
          <div className="card-header"><span className="card-title">Energy Trend (kW)</span></div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={a.energy_series} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="eGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#4a7a9b' }} tickFormatter={() => ''} />
                <YAxis tick={{ fontSize: 11, fill: '#4a7a9b' }} unit=" kW" />
                <Tooltip contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number) => [`${v} kW`, 'Energy']} />
                <Area type="monotone" dataKey="value" stroke="#a78bfa" fill="url(#eGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strategy Distribution */}
        <div className="card">
          <div className="card-header"><span className="card-title">Cooling Strategy Distribution</span></div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={a.strategy_distribution} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#4a7a9b' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#8aafcc' }} width={120} />
                <Tooltip contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number, _: string, e) => [`${v} ticks (${e.payload.pct}%)`, 'Count']} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {a.strategy_distribution.map((_, i) => (
                    <Cell key={i} fill={STRATEGY_COLOURS[i % STRATEGY_COLOURS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="section-title mt-6"><span className="dot" />Optimisation Insights</div>
      <div className="insights-list">
        {a.insights.map((ins, i) => (
          <div key={i} className="insight-item">
            <span className="insight-icon">💡</span>
            <span>{ins}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
