import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export class SceneManager {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  controls: OrbitControls
  private animationFrameId: number | null = null
  private onFrameCallbacks: Array<(delta: number) => void> = []
  private clock = new THREE.Clock()

  constructor(canvas: HTMLCanvasElement) {
    // Scene
    this.scene = new THREE.Scene()

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      30,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100
    )
    this.camera.position.set(0, 1.3, 2.5)

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true
    })
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0

    // Lighting — 3-point setup
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2)
    keyLight.position.set(2, 3, 4)
    this.scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x8888ff, 0.5)
    fillLight.position.set(-2, 1, 2)
    this.scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.3)
    rimLight.position.set(0, 2, -4)
    this.scene.add(rimLight)

    const ambient = new THREE.AmbientLight(0xffffff, 0.4)
    this.scene.add(ambient)

    // Orbit controls
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.target.set(0, 1.0, 0)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.1
    this.controls.minDistance = 0.5
    this.controls.maxDistance = 10
    this.controls.update()
  }

  onFrame(callback: (delta: number) => void): () => void {
    this.onFrameCallbacks.push(callback)
    return () => {
      this.onFrameCallbacks = this.onFrameCallbacks.filter((cb) => cb !== callback)
    }
  }

  start(): void {
    if (this.animationFrameId !== null) return

    const animate = (): void => {
      this.animationFrameId = requestAnimationFrame(animate)
      const delta = this.clock.getDelta()

      this.controls.update()
      for (const cb of this.onFrameCallbacks) {
        cb(delta)
      }
      this.renderer.render(this.scene, this.camera)
    }
    animate()
  }

  stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  setBackground(color: string | null): void {
    if (color === null || color === 'transparent') {
      this.scene.background = null
      this.renderer.setClearColor(0x000000, 0)
    } else {
      this.scene.background = new THREE.Color(color)
    }
  }

  dispose(): void {
    this.stop()
    this.controls.dispose()
    this.renderer.dispose()
    this.scene.clear()
  }
}
