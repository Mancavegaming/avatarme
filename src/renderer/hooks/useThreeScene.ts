import { useEffect, useRef, useCallback } from 'react'
import { SceneManager } from '../three/SceneManager'
import { VRMModelManager } from '../three/VRMModelManager'

interface UseThreeSceneReturn {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  sceneManager: React.RefObject<SceneManager | null>
  modelManager: React.RefObject<VRMModelManager | null>
}

export function useThreeScene(background?: string | null): UseThreeSceneReturn {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const sceneManagerRef = useRef<SceneManager | null>(null)
  const modelManagerRef = useRef<VRMModelManager | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const scene = new SceneManager(canvas)
    const model = new VRMModelManager(scene.scene)
    sceneManagerRef.current = scene
    modelManagerRef.current = model

    if (background !== undefined) {
      scene.setBackground(background ?? null)
    }

    // VRM update callback
    const unsubscribe = scene.onFrame((delta) => {
      model.update(delta)
    })

    scene.start()

    // Resize observer
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) {
          scene.resize(width, height)
        }
      }
    })
    observer.observe(canvas.parentElement ?? canvas)

    return () => {
      unsubscribe()
      observer.disconnect()
      scene.dispose()
      model.unload()
      sceneManagerRef.current = null
      modelManagerRef.current = null
    }
  }, [])

  // Update background when it changes
  useEffect(() => {
    if (background !== undefined && sceneManagerRef.current) {
      sceneManagerRef.current.setBackground(background ?? null)
    }
  }, [background])

  return {
    canvasRef,
    sceneManager: sceneManagerRef,
    modelManager: modelManagerRef
  }
}
