import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { TelemetryResponse } from '../../api/client'

interface Props { history: TelemetryResponse[] }

export default function ResourceTrendChart({ history }: Props) {
  const data = history.map((h, i) => ({
    t: i + 1,
    energy: h.telemetry.energy_consumption,
    water: h.telemetry.water_use * 10, // scale for visibility on same axis
  }))

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Resource Trend — Energy &amp; Water</span>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Water ×10 for scale</span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#00d2ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00d2ff" stopOpacity={0}   />
              </linearGradient>
              <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="t" tick={{ fontSize: 11, fill: '#4a7a9b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#4a7a9b' }} />
            <Tooltip
              contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#8aafcc' }}
              itemStyle={{ color: '#e8f4ff' }}
              formatter={(v: number, name: string) =>
                name === 'Water ×10' ? [`${(v / 10).toFixed(1)} L/min`, name] : [`${v.toFixed(0)} kW`, name]
              }
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#8aafcc' }} />
            <Area type="monotone" dataKey="energy" stroke="#00d2ff" fill="url(#energyGrad)" strokeWidth={2} name="Energy (kW)" />
            <Area type="monotone" dataKey="water"  stroke="#38bdf8" fill="url(#waterGrad)"  strokeWidth={2} name="Water ×10" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
