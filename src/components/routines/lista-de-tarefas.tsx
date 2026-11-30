"use client"

import { useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Botao } from "@/components/routines/botao"
import { Campo } from "@/components/routines/campo"
import { Clareira } from "@/components/routines/clareira"
import { Icone } from "@/components/routines/icone"
import { Lanterna } from "@/components/routines/lanternas"

export interface Tarefa {
  id: string
  titulo: string
  planejados: number
  feitos: number
  minutos: number
  concluida?: boolean
}

export function formatarMinutos(m: number) {
  if (!m) return "0 min"
  if (m < 60) return m + " min"
  const r = m % 60
  return Math.floor(m / 60) + "h" + (r ? " " + String(r).padStart(2, "0") : "")
}

interface LinhaDeTarefaProps {
  tarefa: Tarefa
  ativa: boolean
  nova: boolean
  onAlternar?: () => void
  onFocar?: () => void
  onAcoes?: () => void
  onExcluir?: () => void
  onEditarMeta?: (meta: number) => Promise<boolean>
  onRegistrar?: () => void
}

function LinhaDeTarefa({ tarefa: t, ativa, nova, onAlternar, onFocar, onAcoes, onExcluir, onEditarMeta, onRegistrar }: LinhaDeTarefaProps) {
  const [aberto, setAberto] = useState(false)
  const [acao, setAcao] = useState<"menu" | "excluir" | "meta">("menu")
  const [meta, setMeta] = useState(t.planejados)
  const minimo = Math.min(12, Math.max(1, t.feitos))
  const metaValida = Number.isInteger(meta) && meta >= minimo && meta <= 12
  const temMenu = Boolean(onExcluir || onRegistrar || onEditarMeta)

  function fecha() {
    setAberto(false)
    setAcao("menu")
  }

  return (
    <li
      className={cn("r-linha", ativa && "r-linha--ativa", t.concluida && "r-linha--feita", nova && "r-linha--nova")}
      onKeyDown={(e) => {
        if (e.key === "Escape") fecha()
      }}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={Boolean(t.concluida)}
        className="r-caixa"
        aria-label={(t.concluida ? "Reabrir " : "Concluir ") + t.titulo}
        onClick={onAlternar}
      >
        {t.concluida ? <Icone nome="check" size={16} /> : null}
      </button>
      <div className="r-linha__texto">
        <p className="r-linha__titulo">
          <span>{t.titulo}</span>
        </p>
        <p className="r-linha__meta">
          <span className="r-linha__pips" role="img" aria-label={`${t.feitos} de ${t.planejados} pomodoros`}>
            {Array.from({ length: t.planejados }, (_, i) => (
              <Lanterna key={i} acesa={i < t.feitos} size={11} />
            ))}
          </span>
          <span>
            {t.feitos} de {t.planejados}
          </span>
          <span>{formatarMinutos(t.minutos)}</span>
        </p>
      </div>
      {t.concluida ? (
        <span className="r-linha__selo">Concluída</span>
      ) : (
        <Botao variante="travessao" onClick={onFocar} aria-pressed={ativa}>
          {ativa ? "Em foco" : "Focar"}
        </Botao>
      )}
      <Botao
        variante="icone"
        icone="reticencias"
        rotulo={"Ações de " + t.titulo}
        aria-expanded={temMenu ? aberto : undefined}
        onClick={() => {
          if (!temMenu) {
            onAcoes?.()
            return
          }
          setAberto(!aberto)
          setAcao("menu")
        }}
      />
      {aberto ? (
        <div className="r-linha__acoes">
          {acao === "meta" ? (
            <>
              <Campo
                tipo="passos"
                rotulo="Pomodoros planejados"
                valor={meta}
                min={minimo}
                max={12}
                onMudar={valor => setMeta(Number(valor))}
                erro={metaValida ? undefined : `Escolha um número inteiro de ${minimo} a 12.`}
              />
              <Botao variante="travessao" onClick={fecha}>Cancelar</Botao>
              <Botao disabled={!metaValida} onClick={async () => {
                if (await onEditarMeta?.(meta)) fecha()
              }}>Salvar meta</Botao>
            </>
          ) : acao === "excluir" ? (
            <>
              <span>Excluir esta tarefa?</span>
              <Botao variante="contorno" onClick={fecha}>
                Manter tarefa
              </Botao>
              <Botao variante="perigo" onClick={() => onExcluir?.()}>
                Excluir tarefa
              </Botao>
            </>
          ) : (
            <>
              {onRegistrar && !t.concluida && t.feitos < t.planejados ? (
                <Botao
                  variante="travessao"
                  onClick={() => {
                    onRegistrar()
                    fecha()
                  }}
                >
                  Registrar pomodoro
                </Botao>
              ) : null}
              {onEditarMeta ? (
                <Botao variante="travessao" onClick={() => {
                  setMeta(t.planejados)
                  setAcao("meta")
                }}>Editar meta</Botao>
              ) : null}
              {onExcluir ? (
                <Botao variante="travessao" onClick={() => setAcao("excluir")}>
                  Excluir
                </Botao>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </li>
  )
}

interface ListaDeTarefasProps {
  tarefas: Tarefa[]
  ativaId?: string | null
  onAlternar?: (id: string) => void
  onFocar?: (id: string) => void
  onAcoes?: (id: string) => void
  // Com onAdicionar aparece o campo de nova tarefa.
  onAdicionar?: (titulo: string) => void | Promise<boolean | void>
  onExcluir?: (id: string) => void
  onEditarMeta?: (id: string, meta: number) => Promise<boolean>
  onRegistrar?: (id: string) => void
}

// Tarefas em linhas separadas por filetes, com conclusão, lanternas por pomodoro, foco e menu.
export function ListaDeTarefas({
  tarefas,
  ativaId,
  onAlternar,
  onFocar,
  onAcoes,
  onAdicionar,
  onEditarMeta,
  onExcluir,
  onRegistrar,
}: ListaDeTarefasProps) {
  // As primeiras tarefas que aparecem (inclusive as lidas do localStorage depois da
  // hidratação) não animam; as que chegam depois deslizam para o lugar.
  const [iniciais, setIniciais] = useState<Set<string> | null>(null)
  if (iniciais === null && tarefas.length > 0) setIniciais(new Set(tarefas.map((t) => t.id)))
  const [texto, setTexto] = useState("")
  const campoNova = useRef<HTMLInputElement>(null)

  const chama = (f: ((id: string) => void) | undefined, id: string) => (f ? () => f(id) : undefined)

  const lista = (
    <ul className="r-lista">
      {tarefas.map((t) => (
        <LinhaDeTarefa
          key={t.id}
          tarefa={t}
          ativa={t.id === ativaId}
          nova={iniciais !== null && !iniciais.has(t.id)}
          onAlternar={chama(onAlternar, t.id)}
          onFocar={chama(onFocar, t.id)}
          onAcoes={chama(onAcoes, t.id)}
          onExcluir={chama(onExcluir, t.id)}
          onEditarMeta={onEditarMeta ? meta => onEditarMeta(t.id, meta) : undefined}
          onRegistrar={chama(onRegistrar, t.id)}
        />
      ))}
    </ul>
  )

  if (!onAdicionar) return lista

  return (
    <div className="r-tarefas">
      {lista}
      {tarefas.length ? null : (
        // Sem tarefas, a Clareira convida a criar a primeira; a ação leva ao campo abaixo.
        <Clareira titulo="A clareira está livre" acao="Criar tarefa" onAcao={() => campoNova.current?.focus()}>
          Crie uma tarefa para vincular à próxima sessão de foco.
        </Clareira>
      )}
      <form
        className="r-nova"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!texto.trim()) return
          const enviado = texto
          const salvo = await onAdicionar(enviado.trim())
          if (salvo !== false) setTexto(atual => atual === enviado ? "" : atual)
        }}
      >
        <input
          ref={campoNova}
          className="r-campo__input"
          aria-label="Nova tarefa"
          placeholder="Escreva uma tarefa"
          value={texto}
          maxLength={120}
          onChange={(e) => setTexto(e.target.value)}
        />
        <Botao type="submit" icone="mais" disabled={!texto.trim()}>
          Adicionar
        </Botao>
      </form>
    </div>
  )
}
