import type { ReactNode } from "react"
import { Botao } from "@/components/routines/botao"

interface ClareiraProps {
  titulo: string
  acao?: string
  onAcao?: () => void
  children?: ReactNode
}

// Estado vazio: um pequeno sol sobre a linha do horizonte, uma frase e uma ação.
export function Clareira({ titulo, acao, onAcao, children }: ClareiraProps) {
  return (
    <div className="r-clareira">
      <svg viewBox="0 0 240 100" width={240} height={100} aria-hidden="true">
        <path className="r-clareira__sol" d="M88 72a32 32 0 0 1 64 0z" />
        <path
          className="r-clareira__serra"
          d="M8 72C40 70 52 40 72 46C88 52 92 70 112 72M130 72C150 68 160 52 176 56C194 60 200 70 232 72"
        />
        <path className="r-clareira__agua" d="M20 72h200M74 82h92M96 91h48" />
      </svg>
      <p className="r-clareira__titulo">{titulo}</p>
      {children ? <p className="r-clareira__desc">{children}</p> : null}
      {acao ? (
        <Botao variante="papel" seta onClick={onAcao}>
          {acao}
        </Botao>
      ) : null}
    </div>
  )
}
