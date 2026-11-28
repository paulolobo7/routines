import type { TimerMode } from "@/types"
import type { Modo } from "@/components/routines/cena-svg"

export type { Modo }

// Os modos do app (focus, shortBreak, longBreak) com os nomes do design.
export const MODO_DO_TIMER: Record<TimerMode, Modo> = {
  focus: "foco",
  shortBreak: "curta",
  longBreak: "longa",
}

export const TIMER_DO_MODO: Record<Modo, TimerMode> = {
  foco: "focus",
  curta: "shortBreak",
  longa: "longBreak",
}

export const MODOS: readonly { id: Modo; rotulo: string; minutos: number }[] = [
  { id: "foco", rotulo: "Foco", minutos: 25 },
  { id: "curta", rotulo: "Pausa curta", minutos: 5 },
  { id: "longa", rotulo: "Pausa longa", minutos: 15 },
]
