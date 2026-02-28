import { useState, useEffect, useCallback } from 'react'

export default function SettingsScreen(): React.JSX.Element {
  const [apiKey, setApiKey] = useState('')
  const [selectedCamera, setSelectedCamera] = useState('')
  const [fps, setFps] = useState<30 | 60>(30)
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([])
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // Load settings
    window.api.getSettings().then((settings) => {
      setApiKey(settings.tripoApiKey || '')
      setSelectedCamera(settings.selectedCamera || '')
      setFps(settings.fps || 30)
    })

    // Enumerate cameras
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        setCameras(devices.filter((d) => d.kind === 'videoinput'))
      })
      .catch(console.error)
  }, [])

  const handleSave = useCallback(async () => {
    await window.api.setSetting('tripoApiKey', apiKey)
    await window.api.setSetting('selectedCamera', selectedCamera)
    await window.api.setSetting('fps', fps)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [apiKey, selectedCamera, fps])

  return (
    <div className="h-full flex flex-col p-8 max-w-2xl">
      <div className="drag-region h-9" />
      <h2 className="text-xl font-bold text-gray-200 mb-6">Settings</h2>

      <div className="space-y-6">
        {/* API Key */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Tripo API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your Tripo API key"
            className="w-full py-2 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-violet-500/50"
          />
          <p className="mt-1 text-xs text-gray-600">
            Get your API key from{' '}
            <a href="https://www.tripo3d.ai/" className="text-violet-400 hover:underline">
              tripo3d.ai
            </a>
          </p>
        </div>

        {/* Camera */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Default Camera
          </label>
          <select
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            className="w-full py-2 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50"
          >
            <option value="">Auto (system default)</option>
            {cameras.map((cam) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label || `Camera ${cam.deviceId.slice(0, 8)}`}
              </option>
            ))}
          </select>
        </div>

        {/* FPS */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Target FPS
          </label>
          <div className="flex gap-3">
            {([30, 60] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFps(f)}
                className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                  fps === f
                    ? 'border-violet-500/50 bg-violet-600/20 text-violet-400'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {f} FPS
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          className="py-2.5 px-6 rounded-lg bg-violet-600 hover:bg-violet-500 font-medium transition-colors"
        >
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>

      <div className="mt-auto text-xs text-gray-700">
        Avatar Me v1.0.0
      </div>
    </div>
  )
}
