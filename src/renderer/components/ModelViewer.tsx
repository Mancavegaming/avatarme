import { useEffect, useCallback } from 'react'
import { useThreeScene } from '../hooks/useThreeScene'
import { useAppStore } from '../stores/app-store'

interface ModelViewerProps {
  background?: string | null
  className?: string
  onSceneReady?: (sceneManager: NonNullable<ReturnType<typeof useThreeScene>['sceneManager']['current']>, modelManager: NonNullable<ReturnType<typeof useThreeScene>['modelManager']['current']>) => void
}

export default function ModelViewer({
  background,
  className = '',
  onSceneReady
}: ModelViewerProps): React.JSX.Element {
  const { canvasRef, sceneManager, modelManager } = useThreeScene(background)
  const { currentModelPath } = useAppStore()

  // Load model when path changes
  useEffect(() => {
    const mm = modelManager.current
    if (!mm || !currentModelPath) return

    async function loadModel(): Promise<void> {
      try {
        // Check if it's a file:// path that needs IPC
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

  // Notify parent when scene is ready
  useEffect(() => {
    if (onSceneReady && sceneManager.current && modelManager.current) {
      onSceneReady(sceneManager.current, modelManager.current)
    }
  }, [onSceneReady, sceneManager.current, modelManager.current])

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
    </div>
  )
}
