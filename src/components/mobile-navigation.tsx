"use client"

import { ListChecks, Mountain, Sun, type LucideIcon } from "lucide-react"

export const SECOES: readonly { id: string; rotulo: string; icone: LucideIcon }[] = [
  { id: "timer-section", rotulo: "Timer", icone: Sun },
  { id: "tasks-section", rotulo: "Tarefas", icone: ListChecks },
  { id: "stats-section", rotulo: "Semana", icone: Mountain },
]

interface MobileNavigationProps {
  activeSection: string
  onNavigate: (sectionId: string) => void
}

// Barra móvel do design: fixa no rodapé abaixo de 768px; o item ativo ganha filete poente.
export function MobileNavigation({ activeSection, onNavigate }: MobileNavigationProps) {
  return (
    <nav className="r-barra fixed inset-x-0 bottom-0 z-40 md:hidden" aria-label="Navegação principal">
      {SECOES.map((secao) => {
        const Icone = secao.icone
        return (
          <button
            key={secao.id}
            type="button"
            aria-current={activeSection === secao.id ? "page" : undefined}
            onClick={() => onNavigate(secao.id)}
          >
            <Icone className="r-icone size-5" strokeWidth={1.5} aria-hidden="true" />
            <span>{secao.rotulo}</span>
          </button>
        )
      })}
    </nav>
  )
}
