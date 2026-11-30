import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface CapituloProps {
  numero?: string
  rotulo?: string
  titulo: ReactNode
  // Aberturas de tela usam o título grande.
  grande?: boolean
  centro?: boolean
  nivel?: "h1" | "h2"
  id?: string
  children?: ReactNode
}

// Abertura de seção: rótulo numerado, título serifado, filete curto e uma frase.
export function Capitulo({ numero, rotulo, titulo, grande, centro, nivel = "h2", id, children }: CapituloProps) {
  const Titulo = nivel
  return (
    <div className={cn("r-capitulo", centro && "r-capitulo--centro")}>
      {rotulo ? (
        <p className="r-capitulo__rotulo">
          {numero ? <span>{numero}</span> : null}
          {rotulo}
        </p>
      ) : null}
      <Titulo id={id} className={cn("r-capitulo__titulo", grande && "r-capitulo__titulo--grande")}>
        {titulo}
      </Titulo>
      <span className="r-capitulo__filete" aria-hidden="true" />
      {children ? <div className="r-capitulo__corpo">{children}</div> : null}
    </div>
  )
}
