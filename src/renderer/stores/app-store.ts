import { create } from 'zustand'

export type Screen = 'home' | 'generate' | 'animate' | 'settings'

interface AppState {
  currentModelPath: string | null
  currentModelName: string | null
  isOBSMode: boolean

  setCurrentModel: (path: string | null, name?: string | null) => void
  setOBSMode: (enabled: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentModelPath: null,
  currentModelName: null,
  isOBSMode: false,

  setCurrentModel: (path, name = null) => set({ currentModelPath: path, currentModelName: name }),
  setOBSMode: (enabled) => set({ isOBSMode: enabled })
}))
