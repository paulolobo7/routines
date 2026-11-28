import { cn } from "@/lib/utils"
import { MODOS, type Modo } from "@/components/routines/modo"

interface TrilhaDeModosProps {
  modo?: Modo
  duracoes?: Partial<Record<Modo, number>>
  onMudar?: (modo: Modo) => void
}

// Foco, Pausa curta e Pausa longa como uma trilha sublinhada na cor de cada modo.
export function TrilhaDeModos({ modo = "foco", duracoes, onMudar }: TrilhaDeModosProps) {
  return (
    <div className="r-trilha" role="group" aria-label="Modo do timer">
      {MODOS.map((m) => (
        <button
          key={m.id}
          type="button"
          className={cn("r-trilha__item", `r-modo-${m.id}`)}
          aria-pressed={m.id === modo}
          onClick={() => onMudar?.(m.id)}
        >
          <span>{m.rotulo}</span>
          <small>{duracoes?.[m.id] || m.minutos} min</small>
        </button>
      ))}
    </div>
  )
}
