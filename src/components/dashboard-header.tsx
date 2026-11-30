"use client"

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

// Cabeçalho do design: transparente sobre a abertura, marca à esquerda, navegação
// com sublinhado no item ativo e ações à direita. No celular vira o topo da Tela
// Celular: marca, ajustes e o ícone de pessoa.
export function DashboardHeader({ activeSection, onNavigate, onOpenSettings }: DashboardHeaderProps) {
  return (
    <header className="r-cab relative z-10">
      <button type="button" onClick={() => onNavigate("timer-section")} aria-label="Ir para o timer do Routines">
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
        <ThemeToggle className="r-so-desktop" />
        <Botao variante="icone" icone="ajustes" rotulo="Ajustar durações" onClick={onOpenSettings} />
        <AuthButton className="r-so-desktop" />
        <AuthButton compacto className="r-so-celular" />
      </div>
    </header>
  )
}
