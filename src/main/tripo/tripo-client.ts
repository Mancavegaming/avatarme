import type {
  TripoCreateTaskRequest,
  TripoCreateTaskResponse,
  TripoGetTaskResponse
} from './tripo-types'

const TRIPO_API_BASE = 'https://api.tripo3d.ai/v2/openapi'

export class TripoClient {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${TRIPO_API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        ...options.headers
      }
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }))
      throw new Error(`Tripo API error: ${error.message || response.statusText}`)
    }

    return response.json() as Promise<T>
  }

  async createTextToModelTask(prompt: string): Promise<string> {
    const body: TripoCreateTaskRequest = {
      type: 'text_to_model',
      prompt
    }

    const result = await this.request<TripoCreateTaskResponse>('/task', {
      method: 'POST',
      body: JSON.stringify(body)
    })

    return result.data.task_id
  }

  async getTask(taskId: string): Promise<TripoGetTaskResponse> {
    return this.request<TripoGetTaskResponse>(`/task/${taskId}`)
  }
}
