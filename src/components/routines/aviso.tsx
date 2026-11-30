import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Botao } from "@/components/routines/botao"
import { Cenario } from "@/components/routines/cenario"
import type { Modo } from "@/components/routines/modo"

interface AvisoProps {
  // O modo que vem a seguir: dá o recorte de paisagem.
  modo?: Modo
  titulo: string
  acao?: string
  onAcao?: () => void
  onFechar?: () => void
  className?: string
  children?: ReactNode
}

// Aviso flutuante de fim de sessão, com um recorte da paisagem do próximo modo.
export function Aviso({ modo = "curta", titulo, acao, onAcao, onFechar, className, children }: AvisoProps) {
  return (
    <div className={cn("r-aviso", `r-modo-${modo}`, className)} role="status">
      <Cenario modo={modo} className="r-aviso__cena" grao={false} ajuste="xMidYMid slice" />
      <div className="r-aviso__texto">
        <p className="r-aviso__titulo">{titulo}</p>
        {children ? <p className="r-aviso__desc">{children}</p> : null}
        {acao ? (
          <Botao variante="travessao" onClick={onAcao}>
            {acao}
          </Botao>
        ) : null}
      </div>
      <Botao variante="icone" icone="fechar" rotulo="Dispensar aviso" onClick={onFechar} />
    </div>
  )
}
