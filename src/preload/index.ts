import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get-all'),
  getSetting: (key: string) => ipcRenderer.invoke('settings:get', key),
  setSetting: (key: string, value: unknown) => ipcRenderer.invoke('settings:set', key, value),

  // Models
  getDefaultModelPath: () => ipcRenderer.invoke('models:get-default-path') as Promise<string | null>,
  listCachedModels: () => ipcRenderer.invoke('models:list-cached'),
  getModelsDir: () => ipcRenderer.invoke('models:get-dir'),
  importVRM: () => ipcRenderer.invoke('models:import-vrm'),
  readModelFile: (path: string) => ipcRenderer.invoke('models:read-file', path),

  // Tripo
  generateModel: (prompt: string) => ipcRenderer.invoke('tripo:generate', prompt),
  onTripoProgress: (callback: (data: { taskId: string; progress: number; status: string }) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, data: { taskId: string; progress: number; status: string }) => callback(data)
    ipcRenderer.on('tripo:progress', handler)
    return () => ipcRenderer.removeListener('tripo:progress', handler)
  },
  onTripoDownloadProgress: (callback: (data: { taskId: string; percent: number }) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, data: { taskId: string; percent: number }) => callback(data)
    ipcRenderer.on('tripo:download-progress', handler)
    return () => ipcRenderer.removeListener('tripo:download-progress', handler)
  },

  // OBS
  openOBSWindow: (config: { background: string }) => ipcRenderer.invoke('obs:open', config),
  closeOBSWindow: () => ipcRenderer.invoke('obs:close')
}

contextBridge.exposeInMainWorld('api', api)

export type ElectronAPI = typeof api
