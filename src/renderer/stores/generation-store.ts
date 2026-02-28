import { create } from 'zustand'

export type GenerationStatus = 'idle' | 'queued' | 'running' | 'downloading' | 'success' | 'failed'

interface GenerationState {
  status: GenerationStatus
  prompt: string
  progress: number
  downloadPercent: number
  error: string | null
  taskId: string | null

  setPrompt: (prompt: string) => void
  startGeneration: (taskId: string) => void
  setProgress: (progress: number, status: string) => void
  setDownloadProgress: (percent: number) => void
  setSuccess: () => void
  setError: (error: string) => void
  reset: () => void
}

export const useGenerationStore = create<GenerationState>((set) => ({
  status: 'idle',
  prompt: '',
  progress: 0,
  downloadPercent: 0,
  error: null,
  taskId: null,

  setPrompt: (prompt) => set({ prompt }),
  startGeneration: (taskId) =>
    set({ status: 'queued', taskId, progress: 0, downloadPercent: 0, error: null }),
  setProgress: (progress, status) =>
    set({ progress, status: status as GenerationStatus }),
  setDownloadProgress: (percent) =>
    set({ downloadPercent: percent, status: 'downloading' }),
  setSuccess: () => set({ status: 'success', progress: 100 }),
  setError: (error) => set({ status: 'failed', error }),
  reset: () =>
    set({ status: 'idle', prompt: '', progress: 0, downloadPercent: 0, error: null, taskId: null })
}))
