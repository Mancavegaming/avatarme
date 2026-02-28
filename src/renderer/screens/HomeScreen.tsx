import { useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import { useAppStore } from '../stores/app-store'
import type { CachedModel } from '../types/ipc'

export default function HomeScreen(): React.JSX.Element {
  const navigate = useNavigate()
  const { setCurrentModel } = useAppStore()
  const [recentModels, setRecentModels] = useState<CachedModel[]>([])

  useEffect(() => {
    window.api.listCachedModels().then(setRecentModels).catch(console.error)
  }, [])

  const handleImportVRM = useCallback(async () => {
    const path = await window.api.importVRM()
    if (path) {
      setCurrentModel(path, path.split(/[/\\]/).pop() ?? 'Imported Model')
      navigate('/animate')
    }
  }, [navigate, setCurrentModel])

  const handleSelectModel = useCallback(
    (model: CachedModel) => {
      setCurrentModel(model.path, model.name)
      navigate('/animate')
    },
    [navigate, setCurrentModel]
  )

  return (
    <div className="h-full flex flex-col p-8">
      {/* Header */}
      <div className="drag-region h-9" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
          Avatar Me
        </h1>
        <p className="text-gray-400 mt-1">Create and animate your VTuber avatar</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <button
          onClick={() => navigate('/generate')}
          className="group p-6 rounded-xl bg-gradient-to-br from-violet-600/10 to-violet-600/5 border border-violet-500/20 hover:border-violet-500/40 transition-all text-left"
        >
          <div className="text-2xl mb-2">&#10024;</div>
          <div className="font-semibold text-gray-200 group-hover:text-white">Generate Avatar</div>
          <div className="text-sm text-gray-500 mt-1">Describe your character and AI creates it</div>
        </button>

        <button
          onClick={handleImportVRM}
          className="group p-6 rounded-xl bg-gradient-to-br from-blue-600/10 to-blue-600/5 border border-blue-500/20 hover:border-blue-500/40 transition-all text-left"
        >
          <div className="text-2xl mb-2">&#128194;</div>
          <div className="font-semibold text-gray-200 group-hover:text-white">Import VRM</div>
          <div className="text-sm text-gray-500 mt-1">Load an existing VRM file for face tracking</div>
        </button>

        <button
          onClick={() => navigate('/animate')}
          className="group p-6 rounded-xl bg-gradient-to-br from-green-600/10 to-green-600/5 border border-green-500/20 hover:border-green-500/40 transition-all text-left"
        >
          <div className="text-2xl mb-2">&#127909;</div>
          <div className="font-semibold text-gray-200 group-hover:text-white">Start Animating</div>
          <div className="text-sm text-gray-500 mt-1">Face tracking with your current avatar</div>
        </button>
      </div>

      {/* Recent Models */}
      {recentModels.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-300 mb-3">Recent Models</h2>
          <div className="grid grid-cols-4 gap-3">
            {recentModels.slice(0, 8).map((model) => (
              <button
                key={model.path}
                onClick={() => handleSelectModel(model)}
                className="p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-left"
              >
                <div className="w-full aspect-square rounded-md bg-gradient-to-br from-gray-700 to-gray-800 mb-2 flex items-center justify-center text-3xl">
                  {model.name.endsWith('.vrm') ? '🧍' : '📦'}
                </div>
                <div className="text-sm text-gray-300 truncate">{model.name}</div>
                <div className="text-xs text-gray-600">
                  {(model.size / 1024 / 1024).toFixed(1)} MB
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
