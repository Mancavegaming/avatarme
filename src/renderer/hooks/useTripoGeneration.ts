import { useEffect, useCallback } from 'react'
import { useGenerationStore } from '../stores/generation-store'
import { useAppStore } from '../stores/app-store'

interface UseTripoGenerationReturn {
  generate: (prompt: string) => Promise<void>
  status: string
  progress: number
  downloadPercent: number
  error: string | null
  reset: () => void
}

export function useTripoGeneration(): UseTripoGenerationReturn {
  const {
    status,
    progress,
    downloadPercent,
    error,
    setPrompt,
    startGeneration,
    setProgress,
    setDownloadProgress,
    setSuccess,
    setError,
    reset
  } = useGenerationStore()

  const { setCurrentModel } = useAppStore()

  // Subscribe to IPC progress events
  useEffect(() => {
    const unsubProgress = window.api.onTripoProgress((data) => {
      setProgress(data.progress, data.status)
    })
    const unsubDownload = window.api.onTripoDownloadProgress((data) => {
      setDownloadProgress(data.percent)
    })

    return () => {
      unsubProgress()
      unsubDownload()
    }
  }, [setProgress, setDownloadProgress])

  const generate = useCallback(
    async (prompt: string) => {
      setPrompt(prompt)
      startGeneration('pending')

      try {
        const filePath = await window.api.generateModel(prompt)
        setSuccess()
        setCurrentModel(filePath, prompt.slice(0, 40))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Generation failed')
      }
    },
    [setPrompt, startGeneration, setSuccess, setError, setCurrentModel]
  )

  return { generate, status, progress, downloadPercent, error, reset }
}
