import { useEffect, useRef, useState, useCallback } from 'react'
import { FaceTracker } from '../tracking/FaceTracker'
import { BlendShapeMapper } from '../tracking/BlendShapeMapper'
import type { VRMModelManager } from '../three/VRMModelManager'
import type { FaceTrackingResult } from '../types/blend-shapes'
import { useTrackingStore } from '../stores/tracking-store'

interface UseFaceTrackingReturn {
  isReady: boolean
  isTracking: boolean
  start: (video: HTMLVideoElement, modelManager: VRMModelManager) => void
  stop: () => void
  calibrate: () => void
  resetCalibration: () => void
  setSmoothing: (value: number) => void
  lastResult: FaceTrackingResult | null
  error: string | null
}

export function useFaceTracking(): UseFaceTrackingReturn {
  const trackerRef = useRef<FaceTracker | null>(null)
  const mapperRef = useRef<BlendShapeMapper>(new BlendShapeMapper())
  const animFrameRef = useRef<number | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const modelRef = useRef<VRMModelManager | null>(null)
  const lastResultRef = useRef<FaceTrackingResult | null>(null)

  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { isTracking, setTracking, setCalibrated, setCurrentResult } = useTrackingStore()

  // Initialize MediaPipe
  useEffect(() => {
    const tracker = new FaceTracker()
    trackerRef.current = tracker
    tracker
      .init()
      .then(() => setIsReady(true))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to init face tracker'))

    return () => {
      tracker.dispose()
    }
  }, [])

  const trackingLoop = useCallback(() => {
    if (!trackerRef.current || !videoRef.current || !modelRef.current) return

    const result = trackerRef.current.detect(videoRef.current, performance.now())
    if (result) {
      lastResultRef.current = result
      mapperRef.current.apply(result, modelRef.current)
      setCurrentResult(result)
    }

    animFrameRef.current = requestAnimationFrame(trackingLoop)
  }, [setCurrentResult])

  const start = useCallback(
    (video: HTMLVideoElement, modelManager: VRMModelManager) => {
      videoRef.current = video
      modelRef.current = modelManager
      setTracking(true)
      trackingLoop()
    },
    [trackingLoop, setTracking]
  )

  const stop = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
    setTracking(false)
    setCurrentResult(null)
  }, [setTracking, setCurrentResult])

  const calibrate = useCallback(() => {
    if (lastResultRef.current) {
      mapperRef.current.calibrate(lastResultRef.current)
      setCalibrated(true)
    }
  }, [setCalibrated])

  const resetCalibration = useCallback(() => {
    mapperRef.current.resetCalibration()
    setCalibrated(false)
  }, [setCalibrated])

  const setSmoothing = useCallback((value: number) => {
    mapperRef.current.setSmoothing(value)
  }, [])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [])

  return {
    isReady,
    isTracking,
    start,
    stop,
    calibrate,
    resetCalibration,
    setSmoothing,
    lastResult: lastResultRef.current,
    error
  }
}
