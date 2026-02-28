import { useCallback, useRef, useState, useEffect } from 'react'
import { useThreeScene } from '../hooks/useThreeScene'
import { useWebcam } from '../hooks/useWebcam'
import { useFaceTracking } from '../hooks/useFaceTracking'
import { useAppStore } from '../stores/app-store'
import { useTrackingStore } from '../stores/tracking-store'
import DebugOverlay from '../components/DebugOverlay'
import { BACKGROUND_OPTIONS } from '../utils/constants'
import type { VRMModelManager } from '../three/VRMModelManager'

export default function AnimateScreen(): React.JSX.Element {
  const { currentModelPath } = useAppStore()
  const { isCalibrated, showDebugOverlay, setShowDebugOverlay, smoothing, setSmoothing } =
    useTrackingStore()

  const [background, setBackground] = useState<string | null>(null)
  const { canvasRef, sceneManager, modelManager } = useThreeScene(background)
  const webcam = useWebcam()
  const tracking = useFaceTracking()
  const modelManagerRef = useRef<VRMModelManager | null>(null)

  // Auto-load default model if none is set
  useEffect(() => {
    if (currentModelPath) return
    window.api.getDefaultModelPath().then((path) => {
      if (path) {
        useAppStore.getState().setCurrentModel(path, 'Default Avatar')
      }
    })
  }, [])

  // Load model when path changes
  useEffect(() => {
    const mm = modelManager.current
    if (!mm || !currentModelPath) return
    modelManagerRef.current = mm

    async function loadModel(): Promise<void> {
      try {
        if (currentModelPath!.includes(':') || currentModelPath!.startsWith('/')) {
          const buffer = await window.api.readModelFile(currentModelPath!)
          await mm!.loadFromArrayBuffer(buffer, currentModelPath!)
        } else {
          await mm!.loadFromURL(currentModelPath!)
        }
      } catch (err) {
        console.error('Failed to load model:', err)
      }
    }
    loadModel()
  }, [currentModelPath, modelManager])

  // Register VRM update
  useEffect(() => {
    const sm = sceneManager.current
    const mm = modelManager.current
    if (!sm || !mm) return
    return sm.onFrame((delta) => mm.update(delta))
  }, [sceneManager.current, modelManager.current])

  const handleStartTracking = useCallback(async () => {
    if (!webcam.isActive) {
      await webcam.start()
    }
    if (webcam.videoRef.current && modelManagerRef.current) {
      tracking.start(webcam.videoRef.current, modelManagerRef.current)
    }
  }, [webcam, tracking])

  const handleStopTracking = useCallback(() => {
    tracking.stop()
    webcam.stop()
  }, [tracking, webcam])

  const handleOBSMode = useCallback(async () => {
    await window.api.openOBSWindow({
      background: background ?? 'transparent'
    })
  }, [background])

  const handleImportVRM = useCallback(async () => {
    const path = await window.api.importVRM()
    if (path) {
      useAppStore.getState().setCurrentModel(path, path.split(/[/\\]/).pop() ?? 'Imported')
    }
  }, [])

  return (
    <div className="h-full flex flex-col">
      <div className="drag-region h-9" />

      <div className="flex-1 flex">
        {/* Main 3D viewport */}
        <div className="flex-1 relative">
          <canvas ref={canvasRef} className="w-full h-full block" />

          {!currentModelPath && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl mb-4">&#127917;</div>
                <p className="text-gray-500 mb-4">No model loaded</p>
                <button
                  onClick={handleImportVRM}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium transition-colors"
                >
                  Import VRM Model
                </button>
              </div>
            </div>
          )}

          {/* Webcam PiP */}
          <div className="absolute bottom-4 left-4 w-48 rounded-lg overflow-hidden border border-white/10 bg-black">
            <video
              ref={webcam.videoRef}
              className="w-full mirror"
              style={{ transform: 'scaleX(-1)' }}
              playsInline
              muted
            />
            {!webcam.isActive && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs">
                Camera off
              </div>
            )}
          </div>

          <DebugOverlay />
        </div>

        {/* Controls panel */}
        <div className="w-64 p-4 border-l border-white/5 flex flex-col gap-4 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
            Controls
          </h3>

          {/* Tracking */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Face Tracking</label>
            {!tracking.isTracking ? (
              <button
                onClick={handleStartTracking}
                disabled={!tracking.isReady || !currentModelPath}
                className="w-full py-2 rounded-lg bg-green-600/20 border border-green-500/30 text-green-400 text-sm hover:bg-green-600/30 disabled:opacity-50 transition-colors"
              >
                {!tracking.isReady ? 'Loading MediaPipe...' : 'Start Tracking'}
              </button>
            ) : (
              <button
                onClick={handleStopTracking}
                className="w-full py-2 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 text-sm hover:bg-red-600/30 transition-colors"
              >
                Stop Tracking
              </button>
            )}
          </div>

          {/* Calibrate */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Calibration</label>
            <div className="flex gap-2">
              <button
                onClick={tracking.calibrate}
                disabled={!tracking.isTracking}
                className="flex-1 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Calibrate
              </button>
              <button
                onClick={tracking.resetCalibration}
                disabled={!isCalibrated}
                className="flex-1 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Camera select */}
          {webcam.devices.length > 0 && (
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Camera</label>
              <select
                value={webcam.selectedDeviceId}
                onChange={(e) => webcam.setSelectedDeviceId(e.target.value)}
                className="w-full py-1.5 px-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50"
              >
                {webcam.devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${d.deviceId.slice(0, 8)}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Smoothing */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Smoothing: {smoothing.toFixed(2)}
            </label>
            <input
              type="range"
              min="0"
              max="0.95"
              step="0.05"
              value={smoothing}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                setSmoothing(v)
                tracking.setSmoothing(v)
              }}
              className="w-full accent-violet-500"
            />
          </div>

          {/* Background */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Background</label>
            <div className="grid grid-cols-2 gap-2">
              {BACKGROUND_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    setBackground(opt.value === 'transparent' ? null : opt.value)
                  }
                  className={`py-1.5 rounded-lg border text-xs transition-colors ${
                    (background === null && opt.value === 'transparent') ||
                    background === opt.value
                      ? 'border-violet-500/50 bg-violet-600/20 text-violet-400'
                      : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Debug */}
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={showDebugOverlay}
              onChange={(e) => setShowDebugOverlay(e.target.checked)}
              className="accent-violet-500"
            />
            Debug overlay
          </label>

          {/* OBS Mode */}
          <button
            onClick={handleOBSMode}
            className="mt-auto w-full py-2.5 rounded-lg bg-violet-600/20 border border-violet-500/30 text-violet-400 text-sm hover:bg-violet-600/30 transition-colors"
          >
            Open OBS Window
          </button>

          {/* Model import */}
          <button
            onClick={handleImportVRM}
            className="w-full py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:bg-white/10 transition-colors"
          >
            Import VRM Model
          </button>
        </div>
      </div>
    </div>
  )
}
