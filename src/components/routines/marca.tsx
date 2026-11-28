import { cn } from "@/lib/utils"

interface SimboloProps {
  size?: number
}

// Sol nascendo de dentro da xícara. O sol usa --sol; a xícara herda a cor do texto.
export function Simbolo({ size = 36 }: SimboloProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="r-marca__simbolo" aria-hidden="true">
      <path d="M13 24a11 11 0 0 1 22 0z" style={{ fill: "var(--sol)" }} />
      <path
        d="M24 4v5M9 10l3.5 3.5M39 10l-3.5 3.5"
        style={{ stroke: "var(--sol)", strokeWidth: 2, strokeLinecap: "round", fill: "none" }}
      />
      <path d="M7 28h34c0 9-7 15-17 15S7 37 7 28z" style={{ fill: "currentColor" }} />
      <path
        d="M40 30c8-1 7 9-3 9"
        style={{ stroke: "currentColor", strokeWidth: 2.5, fill: "none", strokeLinecap: "round" }}
      />
    </svg>
  )
}

interface MarcaProps {
  size?: number
  apenasSimbolo?: boolean
  className?: string
}

export function Marca({ size, apenasSimbolo = false, className }: MarcaProps) {
  return (
    <span className={cn("r-marca", className)}>
      <Simbolo size={size} />
      {apenasSimbolo ? null : <span className="r-marca__nome">Routines</span>}
    </span>
  )
}
