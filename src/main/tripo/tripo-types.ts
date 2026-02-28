export interface TripoCreateTaskRequest {
  type: 'text_to_model'
  prompt: string
  model_version?: string
  texture?: boolean
}

export interface TripoTask {
  task_id: string
  type: string
  status: 'queued' | 'running' | 'success' | 'failed' | 'cancelled'
  input: Record<string, unknown>
  output?: {
    model?: {
      url: string
      type: string
    }
    rendered_image?: {
      url: string
    }
  }
  progress: number
  create_time: number
}

export interface TripoCreateTaskResponse {
  code: number
  data: {
    task_id: string
  }
}

export interface TripoGetTaskResponse {
  code: number
  data: TripoTask
}

export interface TripoError {
  code: number
  message: string
}
