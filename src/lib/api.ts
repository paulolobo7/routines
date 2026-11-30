import type { Task, TimerMode } from "@/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333"

// Formato de erro da API: { error: { code, message, details?, requestId } }
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

// Tarefa como a API devolve: datas chegam como string ISO e ha campos que o front nao usa.
interface ApiTask extends Omit<Task, "createdAt"> {
  userId: string
  clientId: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateTaskPayload {
  title: string
  pomodorosNeeded: number
}

export type UpdateTaskPayload = Partial<
  Pick<Task, "title" | "pomodorosNeeded" | "pomodorosCompleted" | "timeSpentMinutes" | "completed">
>

export interface SyncResult {
  created: number
  skipped: number
  tasks: Task[]
  // clientId (id local do visitante) -> id da tarefa na conta.
  idMap: Record<string, string>
}

function toTask({ userId: _userId, clientId: _clientId, updatedAt: _updatedAt, createdAt, ...rest }: ApiTask): Task {
  return { ...rest, createdAt: new Date(createdAt) }
}

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      credentials: "include",
      // O Fastify rejeita Content-Type JSON com corpo vazio (ex.: DELETE), entao so envia quando ha corpo.
      headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Nao foi possivel conectar ao servidor")
  }

  if (response.status === 204) return undefined as T

  const json = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(
      response.status,
      json?.error?.code ?? "UNKNOWN_ERROR",
      json?.error?.message ?? "Erro inesperado",
    )
  }
  if (json === null || typeof json !== "object" || !("data" in json)) {
    throw new ApiError(response.status, "INVALID_RESPONSE", "A API retornou uma resposta inesperada.")
  }
  return json.data as T
}

export const tasksApi = {
  list: async () => (await request<ApiTask[]>("/tasks")).map(toTask),

  create: async (payload: CreateTaskPayload) =>
    toTask(await request<ApiTask>("/tasks", { method: "POST", body: payload })),

  update: async (id: string, payload: UpdateTaskPayload) =>
    toTask(await request<ApiTask>(`/tasks/${id}`, { method: "PUT", body: payload })),

  remove: (id: string) => request<void>(`/tasks/${id}`, { method: "DELETE" }),

  // Importacao do localStorage: o id local vira clientId e a API devolve os ids reais.
  sync: async (tasks: Task[]): Promise<SyncResult> => {
    const result = await request<{ created: number; skipped: number; tasks: ApiTask[] }>("/tasks/sync", {
      method: "POST",
      body: {
        tasks: tasks.map(task => ({
          clientId: task.id,
          title: task.title.trim(),
          pomodorosNeeded: task.pomodorosNeeded,
          pomodorosCompleted: task.pomodorosCompleted,
          timeSpentMinutes: task.timeSpentMinutes,
          completed: task.completed,
          createdAt: new Date(task.createdAt).toISOString(),
        })),
      },
    })
    const idMap: Record<string, string> = {}
    for (const task of result.tasks) if (task.clientId) idMap[task.clientId] = task.id
    return { ...result, tasks: result.tasks.map(toTask), idMap }
  },
}


export interface SessionInput {
  completedAt?: string
  clientSessionId: string
  type: TimerMode
  durationMinutes: number
  taskId?: string
}

// Resumo da conta como a API devolve em GET /sessions/stats.
export interface SessionStats {
  focusTimeToday: string
  sessionsToday: number
  focusSessionsToday: number
  streak: number
  averagePerDay: string
  last7Days: { day: string; minutes: number }[]
}

export const sessionsApi = {
  record: (input: SessionInput) => request<unknown>("/sessions", { method: "POST", body: input }),
  stats: () => request<SessionStats>("/sessions/stats"),
}

export interface AccountSettings {
  focusDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  timezone: string
}

export const settingsApi = {
  get: () => request<AccountSettings>("/settings"),
  // Envia as três durações juntas e preserva o fuso já salvo.
  put: (settings: AccountSettings) => request<AccountSettings>("/settings", { method: "PUT", body: settings }),
}
