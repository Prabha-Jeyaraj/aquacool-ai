import { create } from 'zustand'
import type { TelemetryResponse, AnalyticsSummary } from '../api/client'

interface TelemetryStore {
  latest: TelemetryResponse | null
  history: TelemetryResponse[]
  analytics: AnalyticsSummary | null
  backendOnline: boolean
  setLatest: (data: TelemetryResponse) => void
  setAnalytics: (data: AnalyticsSummary) => void
  setBackendOnline: (v: boolean) => void
}

export const useTelemetryStore = create<TelemetryStore>((set) => ({
  latest: null,
  history: [],
  analytics: null,
  backendOnline: true,
  setLatest: (data) =>
    set((state) => ({
      latest: data,
      // Keep last 60 ticks for charts
      history: [...state.history.slice(-59), data],
    })),
  setAnalytics: (data) => set({ analytics: data }),
  setBackendOnline: (v) => set({ backendOnline: v }),
}))
