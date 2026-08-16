import axios from 'axios'

// In production/development, proxy or use direct API base URL if provided
const baseURL = (import.meta.env.VITE_API_URL as string | undefined) || '/api'
const api = axios.create({ baseURL, timeout: 10000 })

// ── Types ──────────────────────────────────────────────────────────────────

export interface Telemetry {
  timestamp: number
  cpu_utilization: number
  gpu_utilization: number
  temperature: number
  humidity: number
  ambient_temperature: number
  energy_consumption: number
  water_use: number
}

export interface Prediction {
  predicted_thermal_load: number
  model_note: string
}

export interface Risk {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  explanation: string
}

export interface StrategyScore {
  name: string
  score: number
  thermal_efficiency: number
  energy_efficiency: number
  water_efficiency: number
}

export interface StrategyComparison {
  name: string
  thermal_safety: string
  energy_efficiency: string
  water_consumption: string
}

export interface DecisionFactors {
  predicted_thermal_load: number
  thermal_risk: string
  water_availability: string
  energy_priority: string
  why_explanation: string
}

export interface Recommendation {
  strategy: string
  score: number
  thermal_safety: string
  energy_efficiency: string
  water_awareness: string
  rationale: string
  all_scores: StrategyScore[]
  water_savings_pct: number
  energy_savings_pct: number
  baseline_water: number
  baseline_energy: number
  decision_factors: DecisionFactors
  comparison_matrix: StrategyComparison[]
}

export interface TelemetryResponse {
  telemetry: Telemetry
  prediction: Prediction
  risk: Risk
  recommendation: Recommendation
}

export interface SimulateRequest {
  gpu_utilization: number
  cpu_utilization: number
  ambient_temperature: number
  humidity: number
  water_availability: 'HIGH' | 'MEDIUM' | 'LOW'
  energy_priority: 'LOW' | 'MEDIUM' | 'HIGH'
}

export interface ResourceOptimisation {
  baseline_water: number
  baseline_energy: number
  optimized_water: number
  optimized_energy: number
  water_saving_pct: number
  energy_saving_pct: number
}

export interface AnalyticsSummary {
  sample_count: number
  avg_thermal_load: number
  peak_thermal_load: number
  avg_gpu_util: number
  peak_temperature: number
  avg_energy: number
  avg_water_use: number
  energy_trend: number
  avg_water_savings_pct: number
  avg_energy_savings_pct: number
  resource_optimisation: ResourceOptimisation
  load_series: { time: number; value: number }[]
  energy_series: { time: number; value: number }[]
  water_series: { time: number; value: number }[]
  strategy_distribution: { name: string; count: number; pct: number }[]
  insights: string[]
}

// ── API calls ──────────────────────────────────────────────────────────────

export const fetchTelemetry = (): Promise<TelemetryResponse> =>
  api.get<TelemetryResponse>('/telemetry').then(r => r.data)

export const postSimulate = (req: SimulateRequest): Promise<TelemetryResponse> =>
  api.post<TelemetryResponse>('/simulate', req).then(r => r.data)

export const fetchAnalytics = (): Promise<AnalyticsSummary> =>
  api.get<AnalyticsSummary>('/analytics').then(r => r.data)

export const checkHealth = (): Promise<boolean> =>
  api.get('/health').then(() => true).catch(() => false)
