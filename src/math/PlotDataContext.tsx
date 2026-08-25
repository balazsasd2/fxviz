import { createContext, useContext, type ReactNode } from 'react'
import { useSampledPlot, type SampledPlot } from './useSampledPlot'

const PlotDataContext = createContext<SampledPlot | null>(null)

export function PlotDataProvider({ children }: { children: ReactNode }) {
  const plot = useSampledPlot()
  return <PlotDataContext.Provider value={plot}>{children}</PlotDataContext.Provider>
}

export function usePlotData(): SampledPlot {
  const value = useContext(PlotDataContext)
  if (!value) {
    throw new Error('usePlotData must be used within PlotDataProvider')
  }
  return value
}
