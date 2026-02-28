import { TripoClient } from './tripo-client'
import type { TripoTask } from './tripo-types'

const POLL_INTERVAL = 3000

export interface PollCallbacks {
  onProgress: (progress: number, status: string) => void
  onComplete: (task: TripoTask) => void
  onError: (error: string) => void
}

export function pollTask(
  client: TripoClient,
  taskId: string,
  callbacks: PollCallbacks
): () => void {
  let cancelled = false

  const poll = async (): Promise<void> => {
    if (cancelled) return

    try {
      const response = await client.getTask(taskId)
      const task = response.data

      if (cancelled) return

      callbacks.onProgress(task.progress, task.status)

      switch (task.status) {
        case 'success':
          callbacks.onComplete(task)
          return
        case 'failed':
        case 'cancelled':
          callbacks.onError(`Task ${task.status}`)
          return
        case 'queued':
        case 'running':
          setTimeout(poll, POLL_INTERVAL)
          return
      }
    } catch (err) {
      if (!cancelled) {
        callbacks.onError(err instanceof Error ? err.message : 'Unknown error')
      }
    }
  }

  poll()

  return () => {
    cancelled = true
  }
}
