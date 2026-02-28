import { VRMExpressionPresetName } from '@pixiv/three-vrm'
import type { VRMModelManager } from '../three/VRMModelManager'
import type { FaceTrackingResult } from '../types/blend-shapes'
import { Smoother } from './Smoother'
import { clamp } from '../utils/math'

/**
 * Maps MediaPipe/ARKit blendshapes to VRM expressions.
 * Two modes:
 * - PerfectSync: 1:1 mapping for VRM models with ARKit custom expressions
 * - Basic: maps ARKit to VRM's 19 preset expressions via heuristics
 */
export class BlendShapeMapper {
  private smoother = new Smoother(0.5)
  private calibrationOffset: Record<string, number> = {}
  private isCalibrated = false

  setSmoothing(factor: number): void {
    this.smoother.setFactor(factor)
  }

  calibrate(result: FaceTrackingResult): void {
    this.calibrationOffset = { ...result.blendShapes }
    this.isCalibrated = true
  }

  resetCalibration(): void {
    this.calibrationOffset = {}
    this.isCalibrated = false
    this.smoother.reset()
  }

  apply(result: FaceTrackingResult, modelManager: VRMModelManager): void {
    if (!modelManager.hasVRM()) return

    // Apply calibration offset
    let blendShapes = { ...result.blendShapes }
    if (this.isCalibrated) {
      for (const [key, offset] of Object.entries(this.calibrationOffset)) {
        if (key in blendShapes) {
          blendShapes[key] = clamp(blendShapes[key] - offset, 0, 1)
        }
      }
    }

    // Smooth values
    blendShapes = this.smoother.smoothAll(blendShapes)

    const expressionNames = modelManager.getExpressionNames()
    const hasPerfectSync = expressionNames.some(
      (n) => n.startsWith('eyeBlink') || n.startsWith('mouth')
    )

    if (hasPerfectSync) {
      this.applyPerfectSync(blendShapes, modelManager)
    } else {
      this.applyBasicMapping(blendShapes, modelManager)
    }

    // Head rotation (always apply)
    const headSmoothing = 0.3
    const pitch = this.smoother.smooth('head_pitch', result.headRotation.pitch) * headSmoothing
    const yaw = this.smoother.smooth('head_yaw', result.headRotation.yaw) * headSmoothing
    const roll = this.smoother.smooth('head_roll', result.headRotation.roll) * headSmoothing
    modelManager.setHeadRotation(pitch, yaw, roll)
  }

  /** 1:1 mapping — VRM model has ARKit-named custom expressions */
  private applyPerfectSync(
    blendShapes: Record<string, number>,
    modelManager: VRMModelManager
  ): void {
    for (const [name, value] of Object.entries(blendShapes)) {
      if (name === '_neutral') continue
      modelManager.setCustomExpression(name, clamp(value, 0, 1))
    }
  }

  /** Heuristic mapping to VRM preset expressions */
  private applyBasicMapping(
    bs: Record<string, number>,
    modelManager: VRMModelManager
  ): void {
    // Blink
    const blinkL = bs['eyeBlinkLeft'] ?? 0
    const blinkR = bs['eyeBlinkRight'] ?? 0
    modelManager.setExpression(VRMExpressionPresetName.BlinkLeft, blinkL)
    modelManager.setExpression(VRMExpressionPresetName.BlinkRight, blinkR)

    // Mouth (aa = open)
    const jawOpen = bs['jawOpen'] ?? 0
    modelManager.setExpression(VRMExpressionPresetName.Aa, clamp(jawOpen * 1.5, 0, 1))

    // Mouth shapes
    const mouthFunnel = bs['mouthFunnel'] ?? 0
    const mouthPucker = bs['mouthPucker'] ?? 0
    modelManager.setExpression(VRMExpressionPresetName.Ou, clamp(mouthPucker * 1.5, 0, 1))
    modelManager.setExpression(
      VRMExpressionPresetName.Oh,
      clamp(mouthFunnel * 1.2, 0, 1)
    )

    // Smile → Happy
    const smileL = bs['mouthSmileLeft'] ?? 0
    const smileR = bs['mouthSmileRight'] ?? 0
    const smile = (smileL + smileR) / 2
    modelManager.setExpression(VRMExpressionPresetName.Happy, clamp(smile * 1.5, 0, 1))

    // Frown → Sad
    const frownL = bs['mouthFrownLeft'] ?? 0
    const frownR = bs['mouthFrownRight'] ?? 0
    const frown = (frownL + frownR) / 2
    modelManager.setExpression(VRMExpressionPresetName.Sad, clamp(frown * 2, 0, 1))

    // Brow → Angry
    const browDownL = bs['browDownLeft'] ?? 0
    const browDownR = bs['browDownRight'] ?? 0
    const browDown = (browDownL + browDownR) / 2
    modelManager.setExpression(VRMExpressionPresetName.Angry, clamp(browDown * 2, 0, 1))

    // Surprise
    const eyeWideL = bs['eyeWideLeft'] ?? 0
    const eyeWideR = bs['eyeWideRight'] ?? 0
    const eyeWide = (eyeWideL + eyeWideR) / 2
    const browUp = bs['browInnerUp'] ?? 0
    modelManager.setExpression(
      VRMExpressionPresetName.Surprised,
      clamp((eyeWide + browUp) * 0.8, 0, 1)
    )

    // Eye look directions
    const lookUpL = bs['eyeLookUpLeft'] ?? 0
    const lookUpR = bs['eyeLookUpRight'] ?? 0
    const lookDownL = bs['eyeLookDownLeft'] ?? 0
    const lookDownR = bs['eyeLookDownRight'] ?? 0
    const lookInL = bs['eyeLookInLeft'] ?? 0
    const lookInR = bs['eyeLookInRight'] ?? 0
    const lookOutL = bs['eyeLookOutLeft'] ?? 0
    const lookOutR = bs['eyeLookOutRight'] ?? 0

    modelManager.setExpression(VRMExpressionPresetName.LookUp, (lookUpL + lookUpR) / 2)
    modelManager.setExpression(VRMExpressionPresetName.LookDown, (lookDownL + lookDownR) / 2)
    modelManager.setExpression(VRMExpressionPresetName.LookLeft, (lookOutL + lookInR) / 2)
    modelManager.setExpression(VRMExpressionPresetName.LookRight, (lookInL + lookOutR) / 2)
  }
}
