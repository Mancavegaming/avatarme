import { useTrackingStore } from '../stores/tracking-store'

export default function DebugOverlay(): React.JSX.Element | null {
  const { showDebugOverlay, currentResult } = useTrackingStore()

  if (!showDebugOverlay || !currentResult) return null

  const entries = Object.entries(currentResult.blendShapes)
    .filter(([name]) => name !== '_neutral')
    .sort((a, b) => b[1] - a[1])

  return (
    <div className="absolute top-2 right-2 w-64 max-h-[80vh] overflow-y-auto bg-black/80 rounded-lg p-3 text-xs font-mono">
      <div className="text-violet-400 font-bold mb-2">Blend Shapes</div>

      <div className="mb-3 text-gray-400">
        <div>Pitch: {currentResult.headRotation.pitch.toFixed(2)}</div>
        <div>Yaw: {currentResult.headRotation.yaw.toFixed(2)}</div>
        <div>Roll: {currentResult.headRotation.roll.toFixed(2)}</div>
      </div>

      {entries.map(([name, value]) => (
        <div key={name} className="flex items-center gap-2 mb-0.5">
          <span className="w-32 truncate text-gray-400">{name}</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full transition-all"
              style={{ width: `${Math.min(value * 100, 100)}%` }}
            />
          </div>
          <span className="w-8 text-right text-gray-500">{(value * 100).toFixed(0)}</span>
        </div>
      ))}
    </div>
  )
}
