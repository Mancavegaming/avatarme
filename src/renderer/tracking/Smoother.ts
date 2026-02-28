/** Exponential moving average smoother for reducing tracking jitter */
export class Smoother {
  private values: Record<string, number> = {}
  private factor: number

  constructor(factor = 0.5) {
    this.factor = factor
  }

  setFactor(factor: number): void {
    this.factor = Math.max(0, Math.min(1, factor))
  }

  smooth(key: string, rawValue: number): number {
    if (!(key in this.values)) {
      this.values[key] = rawValue
      return rawValue
    }
    const smoothed = this.values[key] * this.factor + rawValue * (1 - this.factor)
    this.values[key] = smoothed
    return smoothed
  }

  smoothAll(values: Record<string, number>): Record<string, number> {
    const result: Record<string, number> = {}
    for (const [key, val] of Object.entries(values)) {
      result[key] = this.smooth(key, val)
    }
    return result
  }

  reset(): void {
    this.values = {}
  }
}
