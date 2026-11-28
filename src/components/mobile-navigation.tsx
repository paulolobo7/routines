"use client"

import { Icone, type NomeIcone } from "@/components/routines/icone"

export const SECOES: readonly { id: string; rotulo: string; icone: NomeIcone }[] = [
  { id: "timer-section", rotulo: "Timer", icone: "sol" },
  { id: "tasks-section", rotulo: "Tarefas", icone: "tarefas" },
  { id: "stats-section", rotulo: "Semana", icone: "serra" },
]

interface MobileNavigationProps {
  activeSection: string
  onNavigate: (sectionId: string) => void
}

// Barra móvel do design: fixa no rodapé abaixo de 768px; o item ativo ganha filete poente.
export function MobileNavigation({ activeSection, onNavigate }: MobileNavigationProps) {
  return (
    <nav className="r-barra fixed inset-x-0 bottom-0 z-40 md:hidden" aria-label="Navegação principal">
      {SECOES.map((secao) => (
        <button
          key={secao.id}
          type="button"
          aria-current={activeSection === secao.id ? "page" : undefined}
          onClick={() => onNavigate(secao.id)}
        >
          <Icone nome={secao.icone} size={20} />
          <span>{secao.rotulo}</span>
        </button>
      ))}
    </nav>
  )
}
