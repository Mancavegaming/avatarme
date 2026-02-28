import { Matrix4, Euler } from 'three'

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Extract Euler angles (pitch, yaw, roll) from a 4x4 transformation matrix (column-major) */
export function matrixToEuler(matrix: Float32Array): { pitch: number; yaw: number; roll: number } {
  const m = new Matrix4()
  m.fromArray(matrix)
  const euler = new Euler().setFromRotationMatrix(m, 'XYZ')
  return {
    pitch: euler.x,
    yaw: euler.y,
    roll: euler.z
  }
}
