import { useEffect, useRef, useCallback } from 'react'
import { useThreeScene } from '../hooks/useThreeScene'
import { useWebcam } from '../hooks/useWebcam'
import { useFaceTracking } from '../hooks/useFaceTracking'
import { useAppStore } from '../stores/app-store'

/**
 * Minimal full-screen canvas for OBS window capture.
 * No UI chrome — just the 3D avatar on a transparent/colored background.
 */
export default function OBSOutput(): React.JSX.Element {
  const { currentModelPath } = useAppStore()
  const { canvasRef, sceneManager, modelManager } = useThreeScene(null) // transparent
  const webcam = useWebcam()
  const tracking = useFaceTracking()
  const started = useRef(false)

  // Load model
  useEffect(() => {
    const mm = modelManager.current
    if (!mm || !currentModelPath) return

    async function load(): Promise<void> {
      try {
        if (currentModelPath!.includes(':') || currentModelPath!.startsWith('/')) {
          const buffer = await window.api.readModelFile(currentModelPath!)
          await mm!.loadFromArrayBuffer(buffer, currentModelPath!)
        } else {
          await mm!.loadFromURL(currentModelPath!)
        }
      } catch (err) {
        console.error('OBS: Failed to load model:', err)
      }
    }
    load()
  }, [currentModelPath, modelManager])

  // Register VRM update
  useEffect(() => {
    const sm = sceneManager.current
    const mm = modelManager.current
    if (!sm || !mm) return
    return sm.onFrame((delta) => mm.update(delta))
  }, [sceneManager.current, modelManager.current])

  // Auto-start tracking
  useEffect(() => {
    if (started.current) return
    if (!tracking.isReady || !currentModelPath) return

    started.current = true
    ;(async () => {
      await webcam.start()
      if (webcam.videoRef.current && modelManager.current) {
        tracking.start(webcam.videoRef.current, modelManager.current)
      }
    })()

    return () => {
      tracking.stop()
      webcam.stop()
    }
  }, [tracking.isReady, currentModelPath])

  return (
    <div className="w-screen h-screen">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* Hidden video element for webcam */}
      <video ref={webcam.videoRef} className="hidden" playsInline muted />
    </div>
  )
}
