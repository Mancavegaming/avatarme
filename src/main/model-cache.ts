import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, createWriteStream, readdirSync, statSync } from 'fs'
import { unlink } from 'fs/promises'
import https from 'https'
import http from 'http'

const MODELS_DIR = join(app.getPath('userData'), 'models')

function ensureModelsDir(): void {
  if (!existsSync(MODELS_DIR)) {
    mkdirSync(MODELS_DIR, { recursive: true })
  }
}

export function getModelsDir(): string {
  ensureModelsDir()
  return MODELS_DIR
}

export async function downloadModel(
  url: string,
  filename: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  ensureModelsDir()
  const filePath = join(MODELS_DIR, filename)

  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http
    protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        downloadModel(response.headers.location!, filename, onProgress)
          .then(resolve)
          .catch(reject)
        return
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Download failed with status ${response.statusCode}`))
        return
      }

      const totalBytes = parseInt(response.headers['content-length'] || '0', 10)
      let downloadedBytes = 0

      const file = createWriteStream(filePath)
      response.on('data', (chunk: Buffer) => {
        downloadedBytes += chunk.length
        if (totalBytes > 0 && onProgress) {
          onProgress(Math.round((downloadedBytes / totalBytes) * 100))
        }
      })
      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve(filePath)
      })
      file.on('error', (err) => {
        unlink(filePath).catch(() => {})
        reject(err)
      })
    }).on('error', reject)
  })
}

export interface CachedModel {
  name: string
  path: string
  size: number
  createdAt: Date
}

export function listCachedModels(): CachedModel[] {
  ensureModelsDir()
  try {
    return readdirSync(MODELS_DIR)
      .filter((f) => f.endsWith('.glb') || f.endsWith('.vrm'))
      .map((name) => {
        const filePath = join(MODELS_DIR, name)
        const stats = statSync(filePath)
        return {
          name,
          path: filePath,
          size: stats.size,
          createdAt: stats.birthtime
        }
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch {
    return []
  }
}
