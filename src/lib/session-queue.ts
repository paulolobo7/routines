import type { TimerMode } from "@/types"

// Ciclo concluído que ainda não chegou à API. Fica guardado por conta até a API confirmar.
export interface PendingSession {
  id: string // UUID estável: o mesmo em todas as tentativas do registro
  type: TimerMode
  durationMinutes: number
  taskId?: string
  completedAt: string // ISO 8601 com fuso
  invalid?: boolean // a API recusou os dados (400): fica guardado e não trava os demais
}

const keyOf = (userId: string) => `routines:pending-sessions:${userId}`
const legacyKeyOf = (userId: string) => `routines:pending-focus:${userId}`

function isPending(value: unknown): value is PendingSession {
  if (typeof value !== "object" || value === null) return false
  const item = value as Partial<PendingSession>
  return typeof item.id === "string" && typeof item.type === "string" && typeof item.durationMinutes === "number"
}

function parse(raw: string | null): unknown[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Lê a fila da conta. Entradas antigas, no formato { taskId, minutes, cycleId }, viram focos
// com o UUID original; o horário de término delas não é conhecido, então usa o de leitura.
export function readQueue(userId: string): PendingSession[] {
  const current = parse(localStorage.getItem(keyOf(userId))).filter(isPending)
  const legacy = parse(localStorage.getItem(legacyKeyOf(userId)))
    .filter((item): item is { taskId: string; minutes: number; cycleId: string } =>
      typeof item === "object" && item !== null &&
      typeof (item as { cycleId?: unknown }).cycleId === "string" &&
      typeof (item as { minutes?: unknown }).minutes === "number")
    .filter(item => !current.some(entry => entry.id === item.cycleId))
    .map<PendingSession>(item => ({
      id: item.cycleId,
      type: "focus",
      durationMinutes: item.minutes,
      taskId: item.taskId,
      completedAt: new Date().toISOString(),
    }))
  if (!legacy.length && localStorage.getItem(legacyKeyOf(userId)) === null) return current
  const merged = [...current, ...legacy]
  writeQueue(userId, merged)
  localStorage.removeItem(legacyKeyOf(userId))
  return merged
}

export function writeQueue(userId: string, items: PendingSession[]) {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify(items))
  } catch (error) {
    console.error("Não foi possível guardar a fila de sessões:", error)
  }
}
