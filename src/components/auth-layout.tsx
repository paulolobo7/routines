import type { ReactNode } from "react"
import Link from "next/link"
import { Capitulo } from "@/components/routines/capitulo"
import { Cenario } from "@/components/routines/cenario"
import { Marca } from "@/components/routines/marca"

interface Props {
  rotulo: string
  titulo: string
  descricao: string
  children: ReactNode
}

export function AuthLayout({ rotulo, titulo, descricao, children }: Props) {
  return (
    <main>
      <Cenario modo="longa" veu="esquerda" paralaxe className="r-entrar">
        <div className="r-entrar__coluna">
          <Link href="/" aria-label="Voltar ao Routines">
            <Marca size={40} />
          </Link>
          <Capitulo rotulo={rotulo} titulo={titulo} grande nivel="h1">
            {descricao}
          </Capitulo>
          {children}
        </div>
      </Cenario>
    </main>
  )
}
