import { cn } from "@/lib/utils"

// Conjunto mínimo de ícones do design (traço 1,5px, grade 24).
const CAMINHOS = {
  play: "M8 5l11 7-11 7z",
  pausa: "M9 5v14M15 5v14",
  reiniciar: "M4 12a8 8 0 1 0 2.5-5.8M4 3.5V8h4.5",
  mais: "M12 5v14M5 12h14",
  ajustes: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5",
  check: "M5 12.5l4.5 4.5L19 7.5",
  reticencias: "M5 12h.01M12 12h.01M19 12h.01",
  fechar: "M6 6l12 12M18 6L6 18",
  sol: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  lua: "M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z",
  tarefas: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  relogio: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2",
  serra: "M2 19l6-10 4 6 3-5 7 9z",
  pessoa: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5",
  menos: "M5 12h14",
} as const

export type NomeIcone = keyof typeof CAMINHOS

interface IconeProps {
  nome: NomeIcone
  size?: number
  className?: string
}

export function Icone({ nome, size = 18, className }: IconeProps) {
  return (
    <svg
      className={cn("r-icone", className)}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={nome === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={nome === "reticencias" ? 2.6 : 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}
