import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRM, VRMExpressionPresetName, VRMHumanBoneName } from '@pixiv/three-vrm'

export class VRMModelManager {
  private vrm: VRM | null = null
  private scene: THREE.Scene
  private loader: GLTFLoader
  private currentModel: THREE.Group | null = null

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.loader = new GLTFLoader()
    this.loader.register((parser) => new VRMLoaderPlugin(parser))
  }

  async loadFromURL(url: string): Promise<VRM | null> {
    this.unload()
    const gltf = await this.loader.loadAsync(url)
    this.vrm = gltf.userData.vrm as VRM | undefined ?? null
    if (this.vrm) {
      this.scene.add(this.vrm.scene)
      this.vrm.scene.rotation.y = Math.PI // Face camera
      this.currentModel = this.vrm.scene
    }
    return this.vrm
  }

  async loadFromArrayBuffer(buffer: ArrayBuffer, filename: string): Promise<VRM | null> {
    this.unload()

    return new Promise((resolve, reject) => {
      this.loader.parse(
        buffer,
        '',
        (gltf) => {
          this.vrm = gltf.userData.vrm as VRM | undefined ?? null
          if (this.vrm) {
            this.scene.add(this.vrm.scene)
            this.vrm.scene.rotation.y = Math.PI
            this.currentModel = this.vrm.scene
          } else if (gltf.scene) {
            // GLB without VRM metadata — add scene directly
            this.scene.add(gltf.scene)
            this.currentModel = gltf.scene
          }
          resolve(this.vrm)
        },
        (error) => reject(error)
      )
    })
  }

  async loadGLB(buffer: ArrayBuffer): Promise<THREE.Group | null> {
    this.unload()

    return new Promise((resolve, reject) => {
      const basicLoader = new GLTFLoader()
      basicLoader.parse(
        buffer,
        '',
        (gltf) => {
          this.scene.add(gltf.scene)
          this.currentModel = gltf.scene
          resolve(gltf.scene)
        },
        (error) => reject(error)
      )
    })
  }

  unload(): void {
    if (this.currentModel) {
      this.scene.remove(this.currentModel)
      this.currentModel.traverse((child) => {
        if ((child as THREE.Mesh).geometry) {
          ;(child as THREE.Mesh).geometry.dispose()
        }
        if ((child as THREE.Mesh).material) {
          const mat = (child as THREE.Mesh).material
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose())
          } else {
            mat.dispose()
          }
        }
      })
      this.currentModel = null
    }
    this.vrm = null
  }

  getVRM(): VRM | null {
    return this.vrm
  }

  hasVRM(): boolean {
    return this.vrm !== null
  }

  hasModel(): boolean {
    return this.currentModel !== null
  }

  /** Set a VRM preset expression (e.g., 'happy', 'blink') */
  setExpression(name: string, value: number): void {
    if (!this.vrm?.expressionManager) return
    this.vrm.expressionManager.setValue(name as VRMExpressionPresetName, value)
  }

  /** Set a custom expression by name */
  setCustomExpression(name: string, value: number): void {
    if (!this.vrm?.expressionManager) return
    this.vrm.expressionManager.setValue(name, value)
  }

  /** Set head bone rotation */
  setHeadRotation(pitch: number, yaw: number, roll: number): void {
    if (!this.vrm?.humanoid) return
    const headBone = this.vrm.humanoid.getNormalizedBoneNode(VRMHumanBoneName.Head)
    if (headBone) {
      headBone.rotation.set(pitch, yaw, roll)
    }
  }

  /** Call per frame to update VRM internal state */
  update(delta: number): void {
    this.vrm?.update(delta)
  }

  /** Get available expressions */
  getExpressionNames(): string[] {
    if (!this.vrm?.expressionManager) return []
    const names: string[] = []
    const map = this.vrm.expressionManager.expressionMap
    for (const name in map) {
      names.push(name)
    }
    return names
  }
}
