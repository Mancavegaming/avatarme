import { create } from 'zustand'
import type { FaceTrackingResult } from '../types/blend-shapes'

interface TrackingState {
  isTracking: boolean
  isCalibrated: boolean
  showDebugOverlay: boolean
  smoothing: number
  currentResult: FaceTrackingResult | null
  selectedCameraId: string

  setTracking: (tracking: boolean) => void
  setCalibrated: (calibrated: boolean) => void
  setShowDebugOverlay: (show: boolean) => void
  setSmoothing: (smoothing: number) => void
  setCurrentResult: (result: FaceTrackingResult | null) => void
  setSelectedCamera: (id: string) => void
}

export const useTrackingStore = create<TrackingState>((set) => ({
  isTracking: false,
  isCalibrated: false,
  showDebugOverlay: false,
  smoothing: 0.5,
  currentResult: null,
  selectedCameraId: '',

  setTracking: (tracking) => set({ isTracking: tracking }),
  setCalibrated: (calibrated) => set({ isCalibrated: calibrated }),
  setShowDebugOverlay: (show) => set({ showDebugOverlay: show }),
  setSmoothing: (smoothing) => set({ smoothing }),
  setCurrentResult: (result) => set({ currentResult: result }),
  setSelectedCamera: (id) => set({ selectedCameraId: id })
}))
