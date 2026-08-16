import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { TelemetryResponse } from '../../api/client'

interface Props { history: TelemetryResponse[] }

export default function GpuTempChart({ history }: Props) {
  const data = history.map((h, i) => ({
    t: i + 1,
    gpu: h.telemetry.gpu_utilization,
    temp: h.telemetry.temperature,
  }))

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">GPU Utilisation vs Temperature</span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="t" tick={{ fontSize: 11, fill: '#4a7a9b' }} />
            <YAxis yAxisId="left"  tick={{ fontSize: 11, fill: '#4a7a9b' }} domain={[0, 100]} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#4a7a9b' }} domain={[15, 65]} />
            <Tooltip
              contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#8aafcc' }}
              itemStyle={{ color: '#e8f4ff' }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#8aafcc' }} />
            <Bar yAxisId="left" dataKey="gpu" fill="rgba(0,210,255,0.25)" stroke="rgba(0,210,255,0.5)" name="GPU %" />
            <Line yAxisId="right" type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={2} dot={false} name="Temp (°C)" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
