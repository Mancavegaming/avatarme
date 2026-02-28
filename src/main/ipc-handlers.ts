import { ipcMain, BrowserWindow, dialog, app } from 'electron'
import { readFile } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { TripoClient } from './tripo/tripo-client'
import { pollTask } from './tripo/task-poller'
import { downloadModel, listCachedModels, getModelsDir } from './model-cache'
import { getSetting, setSetting, getAllSettings } from './settings-store'
import type { SettingsSchema } from './settings-store'

let obsWindow: BrowserWindow | null = null

export function registerIpcHandlers(): void {
  // --- Settings ---
  ipcMain.handle('settings:get-all', () => {
    return getAllSettings()
  })

  ipcMain.handle('settings:get', (_event, key: keyof SettingsSchema) => {
    return getSetting(key)
  })

  ipcMain.handle('settings:set', (_event, key: keyof SettingsSchema, value: unknown) => {
    setSetting(key, value as never)
  })

  // --- Default Model ---
  ipcMain.handle('models:get-default-path', () => {
    // In dev: relative to project root. In prod: relative to app resources.
    const devPath = join(app.getAppPath(), 'resources/models/default-avatar.vrm')
    const prodPath = join(process.resourcesPath, 'models/default-avatar.vrm')
    if (existsSync(devPath)) return devPath
    if (existsSync(prodPath)) return prodPath
    return null
  })

  // --- Model Cache ---
  ipcMain.handle('models:list-cached', () => {
    return listCachedModels()
  })

  ipcMain.handle('models:get-dir', () => {
    return getModelsDir()
  })

  ipcMain.handle('models:import-vrm', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Import VRM Model',
      filters: [
        { name: 'VRM Models', extensions: ['vrm'] },
        { name: 'GLB Models', extensions: ['glb'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    })

    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('models:read-file', async (_event, filePath: string) => {
    const buffer = await readFile(filePath)
    return buffer.buffer
  })

  // --- Tripo API ---
  ipcMain.handle('tripo:generate', (event, prompt: string) => {
    const apiKey = getSetting('tripoApiKey')
    if (!apiKey) {
      throw new Error('Tripo API key not configured. Set it in Settings.')
    }

    const client = new TripoClient(apiKey)
    const webContents = event.sender

    return new Promise<string>(async (resolve, reject) => {
      try {
        const taskId = await client.createTextToModelTask(prompt)
        webContents.send('tripo:progress', { taskId, progress: 0, status: 'queued' })

        pollTask(client, taskId, {
          onProgress: (progress, status) => {
            if (!webContents.isDestroyed()) {
              webContents.send('tripo:progress', { taskId, progress, status })
            }
          },
          onComplete: async (task) => {
            try {
              const modelUrl = task.output?.model?.url
              if (!modelUrl) {
                reject(new Error('No model URL in response'))
                return
              }

              const filename = `tripo-${taskId}.glb`
              const filePath = await downloadModel(modelUrl, filename, (percent) => {
                if (!webContents.isDestroyed()) {
                  webContents.send('tripo:download-progress', { taskId, percent })
                }
              })

              resolve(filePath)
            } catch (err) {
              reject(err)
            }
          },
          onError: (error) => {
            reject(new Error(error))
          }
        })
      } catch (err) {
        reject(err)
      }
    })
  })

  // --- OBS Window ---
  ipcMain.handle('obs:open', (_event, config: { background: string }) => {
    if (obsWindow && !obsWindow.isDestroyed()) {
      obsWindow.focus()
      return
    }

    const mainWin = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed())
    obsWindow = new BrowserWindow({
      width: 1280,
      height: 720,
      frame: false,
      transparent: config.background === 'transparent',
      backgroundColor:
        config.background === 'transparent' ? undefined : config.background,
      resizable: true,
      webPreferences: {
        preload: mainWin?.webPreferences.preload,
        sandbox: false
      }
    })

    obsWindow.setTitle('Avatar Me - OBS Output')

    if (mainWin) {
      const url = mainWin.webContents.getURL()
      const obsUrl = url.includes('?')
        ? `${url}&obs=true`
        : `${url}?obs=true`
      obsWindow.loadURL(obsUrl)
    }

    obsWindow.on('closed', () => {
      obsWindow = null
    })
  })

  ipcMain.handle('obs:close', () => {
    if (obsWindow && !obsWindow.isDestroyed()) {
      obsWindow.close()
      obsWindow = null
    }
  })
}
