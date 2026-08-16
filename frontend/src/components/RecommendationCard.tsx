import type { Recommendation } from '../api/client'

const METRIC_COLOUR: Record<string, string> = {
  EXCELLENT: '#22c55e',
  HIGH:      '#00d2ff',
  GOOD:      '#a78bfa',
  MODERATE:  '#f59e0b',
}

const RISK_COLOUR: Record<string, string> = {
  LOW:      '#22c55e',
  MEDIUM:   '#f59e0b',
  HIGH:     '#f97316',
  CRITICAL: '#ef4444',
}

interface Props {
  rec: Recommendation
  compact?: boolean
}

export default function RecommendationCard({ rec, compact }: Props) {
  const df = rec.decision_factors

  return (
    <div className="rec-card">
      <div className="card-header">
        <span className="card-title">AI Recommendation</span>
        <span className="badge badge-purple">
          <span className="badge-dot" style={{ background: 'var(--purple-300)' }} />
          AI Decision
        </span>
      </div>

      {/* ✓ AI Selected strategy */}
      <div style={{ marginBottom: 'var(--space-2)' }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--cyan-400)' }}>
          ✓ AI SELECTED:
        </span>
      </div>
      <div className="rec-strategy">{rec.strategy}</div>

      {/* Current metric ratings */}
      <div className="rec-metrics">
        <div className="rec-metric">
          <div className="rec-metric-label">Thermal Safety</div>
          <div className="rec-metric-value" style={{ color: METRIC_COLOUR[rec.thermal_safety] ?? '#e8f4ff' }}>
            {rec.thermal_safety}
          </div>
        </div>
        <div className="rec-metric">
          <div className="rec-metric-label">Energy Efficiency</div>
          <div className="rec-metric-value" style={{ color: METRIC_COLOUR[rec.energy_efficiency] ?? '#e8f4ff' }}>
            {rec.energy_efficiency}
          </div>
        </div>
        <div className="rec-metric">
          <div className="rec-metric-label">Water Awareness</div>
          <div className="rec-metric-value" style={{ color: METRIC_COLOUR[rec.water_awareness] ?? '#e8f4ff' }}>
            {rec.water_awareness}
          </div>
        </div>
      </div>

      {/* AI Decision Factors */}
      {df && (
        <div style={{ marginTop: 'var(--space-4)' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>
            AI Decision Inputs
          </div>
          <div className="ai-decision-factors">
            <div className="ai-factor-item">
              <div className="ai-factor-label">Predicted Thermal Load</div>
              <div className="ai-factor-value">{df.predicted_thermal_load.toFixed(1)}%</div>
            </div>
            <div className="ai-factor-item">
              <div className="ai-factor-label">Thermal Risk</div>
              <div className="ai-factor-value" style={{ color: RISK_COLOUR[df.thermal_risk] ?? 'var(--cyan-300)' }}>
                {df.thermal_risk}
              </div>
            </div>
            <div className="ai-factor-item">
              <div className="ai-factor-label">Water Availability</div>
              <div className="ai-factor-value" style={{ color: df.water_availability === 'LOW' ? '#f97316' : df.water_availability === 'MEDIUM' ? '#f59e0b' : '#22c55e' }}>
                {df.water_availability}
              </div>
            </div>
            <div className="ai-factor-item">
              <div className="ai-factor-label">Energy Priority</div>
              <div className="ai-factor-value" style={{ color: df.energy_priority === 'HIGH' ? '#a78bfa' : 'var(--cyan-300)' }}>
                {df.energy_priority}
              </div>
            </div>
          </div>

          {/* Why this strategy? */}
          <div className="why-explanation">
            <div className="why-title">Why this strategy?</div>
            {df.why_explanation}
          </div>
        </div>
      )}

      {/* Rationale */}
      {compact && (
        <div className="rec-rationale" style={{ marginTop: 'var(--space-4)' }}>{rec.rationale}</div>
      )}

      {/* Strategy Comparison Table */}
      {rec.comparison_matrix && rec.comparison_matrix.length > 0 && (
        <div className="strategy-comparison-section">
          <div className="strategy-comparison-title">Cooling Strategy Comparison</div>
          <table className="strategy-comparison-table">
            <thead>
              <tr>
                <th>Strategy</th>
                <th>Thermal Safety</th>
                <th>Energy</th>
                <th>Water</th>
              </tr>
            </thead>
            <tbody>
              {rec.comparison_matrix.map(s => {
                const isSelected = s.name === rec.strategy
                return (
                  <tr key={s.name} className={isSelected ? 'selected-row' : ''}>
                    <td>
                      {s.name}
                      {isSelected && <span className="selected-badge">✓ AI</span>}
                    </td>
                    <td>{s.thermal_safety}</td>
                    <td>{s.energy_efficiency}</td>
                    <td>{s.water_consumption}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Full score bars (non-compact mode) */}
      {!compact && (
        <div style={{ marginTop: 'var(--space-5)' }}>
          <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>
            All Strategies — Score Ranking
          </div>
          <div className="strategy-list">
            {rec.all_scores.map((s, i) => (
              <div key={s.name} className={`strategy-row${i === 0 ? ' best' : ''}`}>
                <div className="strategy-name">
                  {i === 0 && (
                    <span className="badge badge-cyan" style={{ fontSize: '0.6rem' }}>
                      ★ Best
                    </span>
                  )}
                  {s.name}
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {(s.score * 100).toFixed(1)}
                  </span>
                </div>
                <div className="strategy-bars">
                  <div className="bar-row">
                    <span className="bar-label">Thermal</span>
                    <div className="bar-track">
                      <div className="bar-fill thermal" style={{ width: `${s.thermal_efficiency * 100}%` }} />
                    </div>
                  </div>
                  <div className="bar-row">
                    <span className="bar-label">Energy</span>
                    <div className="bar-track">
                      <div className="bar-fill energy" style={{ width: `${s.energy_efficiency * 100}%` }} />
                    </div>
                  </div>
                  <div className="bar-row">
                    <span className="bar-label">Water</span>
                    <div className="bar-track">
                      <div className="bar-fill water" style={{ width: `${s.water_efficiency * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
