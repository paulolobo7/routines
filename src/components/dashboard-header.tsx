"use client"

import { SlidersHorizontal } from "lucide-react"
import { AuthButton } from "@/components/auth-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Botao } from "@/components/routines/botao"
import { Marca } from "@/components/routines/marca"
import { SECOES } from "@/components/mobile-navigation"

interface DashboardHeaderProps {
  activeSection: string
  onNavigate: (sectionId: string) => void
  onOpenSettings: () => void
}

// Cabeçalho do design: marca, navegação com sublinhado no item ativo e ações à direita.
// Fica fixo com fundo céu enquanto a página rola; abaixo de 768px a Barra móvel assume a navegação.
export function DashboardHeader({ activeSection, onNavigate, onOpenSettings }: DashboardHeaderProps) {
  return (
    <header className="r-cab r-cab--fundo sticky top-0 z-30">
      <button
        type="button"
        onClick={() => onNavigate("timer-section")}
        aria-label="Ir para o timer do Routines"
      >
        <Marca />
      </button>

      <nav className="r-cab__nav" aria-label="Seções principais">
        {SECOES.map((secao) => (
          <button
            key={secao.id}
            type="button"
            className="r-cab__item"
            aria-current={activeSection === secao.id ? "page" : undefined}
            onClick={() => onNavigate(secao.id)}
          >
            {secao.rotulo}
          </button>
        ))}
      </nav>

      <div className="r-cab__acoes">
        <ThemeToggle />
        <Botao
          variante="icone"
          rotulo="Ajustar durações"
          icone={<SlidersHorizontal className="r-icone size-[18px]" strokeWidth={1.5} aria-hidden="true" />}
          onClick={onOpenSettings}
        />
        <AuthButton />
      </div>
    </header>
  )
}
