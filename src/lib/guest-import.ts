import type { Task } from "@/types"

const MAX_TASKS_PER_BATCH = 500
// A API recusa corpos acima de 512 KiB; fica abaixo para sobrar margem.
const MAX_BYTES_PER_BATCH = 400 * 1024

export function readGuestTasks(storageKey: string): Task[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
    return Array.isArray(parsed) ? (parsed as Task[]).filter(item => item && typeof item === "object") : []
  } catch {
    return []
  }
}

// Relê o armazenamento para preservar tarefas criadas enquanto o lote estava em trânsito.
export function removeImportedTasks(storageKey: string, ids: Set<string>) {
  const tasks = readGuestTasks(storageKey)
  const remaining = tasks.filter(task => !ids.has(task.id))
  if (remaining.length !== tasks.length) {
    localStorage.setItem(storageKey, JSON.stringify(remaining))
    window.dispatchEvent(new CustomEvent("routines-storage-sync", { detail: { key: storageKey } }))
  }
  return remaining
}

// Limites da API: título de 1 a 200 após trim, id local de 1 a 64, 1 a 12 pomodoros planejados
// e concluídos entre zero e o planejado.
export function isImportable(task: Task) {
  const title = typeof task.title === "string" ? task.title.trim() : ""
  return (
    title.length >= 1 && title.length <= 200 &&
    typeof task.id === "string" && task.id.length >= 1 && task.id.length <= 64 &&
    Number.isInteger(task.pomodorosNeeded) && task.pomodorosNeeded >= 1 && task.pomodorosNeeded <= 12 &&
    Number.isInteger(task.pomodorosCompleted) && task.pomodorosCompleted >= 0 && task.pomodorosCompleted <= task.pomodorosNeeded &&
    Number.isInteger(task.timeSpentMinutes ?? 0) && (task.timeSpentMinutes ?? 0) >= 0 &&
    typeof task.completed === "boolean"
  )
}

// Divide em lotes de até 500 tarefas e 400 KiB, mantendo os ids.
export function toBatches(tasks: Task[]): Task[][] {
  const batches: Task[][] = []
  let current: Task[] = []
  let bytes = 0
  for (const task of tasks) {
    const size = new TextEncoder().encode(JSON.stringify(task)).length + 200
    if (current.length && (current.length >= MAX_TASKS_PER_BATCH || bytes + size > MAX_BYTES_PER_BATCH)) {
      batches.push(current)
      current = []
      bytes = 0
    }
    current.push(task)
    bytes += size
  }
  if (current.length) batches.push(current)
  return batches
}

// Estado da importação por conta: ids já confirmados e o conjunto de ids adiado.
interface ImportState {
  imported: string[]
  deferred: string
}

const stateKey = (userId: string) => `routines:guest-import:${userId}`

export function readImportState(userId: string): ImportState {
  try {
    const parsed = JSON.parse(localStorage.getItem(stateKey(userId)) ?? "null") as Partial<ImportState> | null
    return { imported: parsed?.imported ?? [], deferred: parsed?.deferred ?? "" }
  } catch {
    return { imported: [], deferred: "" }
  }
}

export function writeImportState(userId: string, state: ImportState) {
  try {
    localStorage.setItem(stateKey(userId), JSON.stringify(state))
  } catch (error) {
    console.error("Não foi possível guardar o estado da importação:", error)
  }
}

export const idsKey = (tasks: Task[]) => tasks.map(task => task.id).sort().join("|")
