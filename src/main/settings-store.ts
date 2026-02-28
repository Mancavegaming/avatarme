import Store from 'electron-store'

interface SettingsSchema {
  tripoApiKey: string
  selectedCamera: string
  fps: 30 | 60
  smoothing: number
  backgroundType: 'transparent' | 'green' | 'blue' | 'custom'
  backgroundColor: string
}

const store = new Store<SettingsSchema>({
  defaults: {
    tripoApiKey: '',
    selectedCamera: '',
    fps: 30,
    smoothing: 0.5,
    backgroundType: 'transparent',
    backgroundColor: '#00ff00'
  }
})

export function getSetting<K extends keyof SettingsSchema>(key: K): SettingsSchema[K] {
  return store.get(key)
}

export function setSetting<K extends keyof SettingsSchema>(
  key: K,
  value: SettingsSchema[K]
): void {
  store.set(key, value)
}

export function getAllSettings(): SettingsSchema {
  return store.store
}

export type { SettingsSchema }
