"use client"

import type { ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { cn } from "@/lib/utils"
import { Botao } from "@/components/routines/botao"

interface PainelProps {
  aberto: boolean
  onFechar: () => void
  rotulo?: string
  titulo: string
  descricao?: string
  perigo?: boolean
  acoes?: ReactNode
  // Onde o véu é desenhado (o design abre o painel sobre a abertura da tela).
  container?: HTMLElement | null
  children?: ReactNode
}

// Diálogo reto com filete superior na cor do modo. O Radix cuida do foco preso e do Esc.
export function Painel({ aberto, onFechar, rotulo, titulo, descricao, perigo, acoes, container, children }: PainelProps) {
  return (
    <Dialog.Root open={aberto} onOpenChange={(open) => (open ? null : onFechar())}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="r-sobre">
          <Dialog.Content
            role={perigo ? "alertdialog" : "dialog"}
            className={cn("r-painel", perigo && "r-painel--perigo")}
            {...(descricao ? {} : { "aria-describedby": undefined })}
          >
            <div className="r-painel__topo">
              <div>
                {rotulo ? <p className="r-capitulo__rotulo">{rotulo}</p> : null}
                <Dialog.Title className="r-painel__titulo">{titulo}</Dialog.Title>
              </div>
              <Dialog.Close asChild>
                <Botao variante="icone" icone="fechar" rotulo="Fechar" />
              </Dialog.Close>
            </div>
            {descricao ? <Dialog.Description className="r-painel__desc">{descricao}</Dialog.Description> : null}
            {children ? <div className="r-painel__corpo">{children}</div> : null}
            {acoes ? <div className="r-painel__acoes">{acoes}</div> : null}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
