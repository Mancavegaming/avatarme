import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTripoGeneration } from '../hooks/useTripoGeneration'
import { PRESET_PROMPTS } from '../utils/constants'
import ModelViewer from '../components/ModelViewer'
import { useAppStore } from '../stores/app-store'

export default function GenerateScreen(): React.JSX.Element {
  const [prompt, setPrompt] = useState('')
  const { generate, status, progress, downloadPercent, error, reset } = useTripoGeneration()
  const { currentModelPath } = useAppStore()
  const navigate = useNavigate()

  const isGenerating = status !== 'idle' && status !== 'success' && status !== 'failed'

  const handleGenerate = useCallback(() => {
    if (!prompt.trim() || isGenerating) return
    generate(prompt.trim())
  }, [prompt, isGenerating, generate])

  const handlePreset = useCallback(
    (presetPrompt: string) => {
      setPrompt(presetPrompt)
    },
    []
  )

  const statusText = (): string => {
    switch (status) {
      case 'queued':
        return 'Queued...'
      case 'running':
        return `Generating... ${progress}%`
      case 'downloading':
        return `Downloading model... ${downloadPercent}%`
      case 'success':
        return 'Done!'
      case 'failed':
        return `Failed: ${error}`
      default:
        return ''
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="drag-region h-9" />
      <div className="flex-1 flex">
        {/* Left panel — prompt input */}
        <div className="w-96 p-6 border-r border-white/5 flex flex-col">
          <h2 className="text-xl font-bold text-gray-200 mb-4">Generate Avatar</h2>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your avatar... e.g., 'cute anime girl with pink hair'"
            className="w-full h-32 bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-violet-500/50"
            disabled={isGenerating}
          />

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="mt-3 w-full py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 font-medium transition-colors"
          >
            {isGenerating ? statusText() : 'Generate'}
          </button>

          {/* Progress bar */}
          {isGenerating && (
            <div className="mt-3 w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-300"
                style={{
                  width: `${status === 'downloading' ? downloadPercent : progress}%`
                }}
              />
            </div>
          )}

          {status === 'failed' && error && (
            <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
              <button onClick={reset} className="ml-2 underline hover:no-underline">
                Try again
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => navigate('/animate')}
                className="flex-1 py-2 rounded-lg bg-green-600/20 border border-green-500/30 text-green-400 text-sm hover:bg-green-600/30"
              >
                Go to Animate
              </button>
              <button
                onClick={reset}
                className="flex-1 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 text-sm hover:bg-white/10"
              >
                Generate Another
              </button>
            </div>
          )}

          {/* Presets */}
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Presets</h3>
            <div className="flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handlePreset(preset.prompt)}
                  disabled={isGenerating}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-gray-200 hover:bg-white/10 disabled:opacity-50 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-auto text-xs text-gray-600">
            Note: Tripo generates GLB models. For full face tracking, import a VRM file.
          </p>
        </div>

        {/* Right panel — 3D preview */}
        <div className="flex-1 relative">
          {currentModelPath ? (
            <ModelViewer background="#1a1a24" className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600">
              <div className="text-center">
                <div className="text-5xl mb-4">&#129302;</div>
                <div>Your generated model will appear here</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
