export interface CachedModel {
  name: string
  path: string
  size: number
  createdAt: string
}

export interface TripoProgressEvent {
  taskId: string
  progress: number
  status: string
}

export interface TripoDownloadProgressEvent {
  taskId: string
  percent: number
}
