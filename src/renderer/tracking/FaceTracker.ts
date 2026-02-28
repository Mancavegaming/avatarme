import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { FaceTrackingResult } from '../types/blend-shapes'
import { matrixToEuler } from '../utils/math'

export class FaceTracker {
  private faceLandmarker: FaceLandmarker | null = null
  private lastVideoTime = -1

  async init(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    )

    this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true
    })
  }

  detect(video: HTMLVideoElement, timestamp: number): FaceTrackingResult | null {
    if (!this.faceLandmarker) return null
    if (video.currentTime === this.lastVideoTime) return null
    this.lastVideoTime = video.currentTime

    const result = this.faceLandmarker.detectForVideo(video, timestamp)

    if (!result.faceBlendshapes?.length) return null

    // Extract blendshape scores
    const blendShapes: Record<string, number> = {}
    for (const category of result.faceBlendshapes[0].categories) {
      blendShapes[category.categoryName] = category.score
    }

    // Extract head rotation from transformation matrix
    let headRotation = { pitch: 0, yaw: 0, roll: 0 }
    if (result.facialTransformationMatrixes?.length) {
      const matrix = result.facialTransformationMatrixes[0].data as Float32Array
      headRotation = matrixToEuler(matrix)
    }

    return {
      blendShapes,
      headRotation,
      timestamp
    }
  }

  dispose(): void {
    this.faceLandmarker?.close()
    this.faceLandmarker = null
  }
}
