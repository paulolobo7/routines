"use client"

import { useState } from "react"
import { Botao } from "@/components/routines/botao"
import { Campo } from "@/components/routines/campo"
import { Painel } from "@/components/routines/painel"
import type { useSettings } from "@/hooks/useSettings"
import type { TimerSettings } from "@/types"

const PADRAO: TimerSettings = { focusDuration: 25, shortBreakDuration: 5, longBreakDuration: 15 }

// Limites do Campo de passos no design.
const MIN = 1
const MAX = 60

function limita(valor: number, padrao: number) {
  return Math.min(MAX, Math.max(MIN, Math.round(valor) || padrao))
}

interface SettingsPanelProps {
  aberto: boolean
  onFechar: () => void
  // Salvar pausa o timer e reinicia a sessão atual.
  onSalvo: () => void
  container?: HTMLElement | null
  state: ReturnType<typeof useSettings>
}

// Painel "Ajustes · Duração das sessões" da Tela Foco.
export function SettingsPanel({ aberto, onFechar, onSalvo, container, state }: SettingsPanelProps) {
  const { settings, browserSettings, save, saving, loading, unavailable, error, reload } = state
  const diverge = unavailable ? false : JSON.stringify(browserSettings) !== JSON.stringify(settings) && state.timezone !== undefined
  const [rascunho, setRascunho] = useState<TimerSettings>(settings)
  const [abertoAntes, setAbertoAntes] = useState(aberto)

  // Ao abrir, o rascunho parte dos valores salvos.
  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto)
    if (aberto) setRascunho(settings)
  }

  const campo = (chave: keyof TimerSettings, rotulo: string) => (
    <Campo
      tipo="passos"
      rotulo={rotulo}
      valor={rascunho[chave]}
      unidade="min"
      min={MIN}
      max={MAX}
      onMudar={(n) => setRascunho((d) => ({ ...d, [chave]: Number(n) }))}
    />
  )

  async function salvar() {
    const novo: TimerSettings = {
      focusDuration: limita(rascunho.focusDuration, PADRAO.focusDuration),
      shortBreakDuration: limita(rascunho.shortBreakDuration, PADRAO.shortBreakDuration),
      longBreakDuration: limita(rascunho.longBreakDuration, PADRAO.longBreakDuration),
    }
    if (!(await save(novo))) return
    onSalvo()
    onFechar()
  }

  return (
    <Painel
      aberto={aberto}
      onFechar={onFechar}
      container={container}
      rotulo="Ajustes"
      titulo="Duração das sessões"
      descricao="Salvar pausa o timer e reinicia a sessão atual."
      acoes={
        <>
          <Botao variante="travessao" onClick={() => setRascunho(PADRAO)}>
            Restaurar padrões
          </Botao>
          <Botao onClick={salvar} disabled={saving || loading || unavailable}>Salvar</Botao>
        </>
      }
    >
      {campo("focusDuration", "Foco")}
      {campo("shortBreakDuration", "Pausa curta")}
      {campo("longBreakDuration", "Pausa longa")}
      {error && <p role="alert">{error}</p>}
      {unavailable && !loading && <Botao variante="travessao" onClick={reload}>Recarregar ajustes</Botao>}
      {state.timezone !== undefined && diverge && (
        <Botao variante="travessao" onClick={() => setRascunho(browserSettings)}>
          Usar os valores deste navegador
        </Botao>
      )}
    </Painel>
  )
}
