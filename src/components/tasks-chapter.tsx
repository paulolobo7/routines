"use client"

import { useMemo } from "react"
import { Capitulo } from "@/components/routines/capitulo"
import { ListaDeTarefas, type Tarefa } from "@/components/routines/lista-de-tarefas"
import type { useGuestImport } from "@/hooks/useGuestImport"
import type { useSessionSync } from "@/hooks/useSessionSync"
import type { useTasks } from "@/hooks/useTasks"
import { Botao } from "@/components/routines/botao"
import type { Task } from "@/types"

function paraTarefa(task: Task): Tarefa {
  return {
    id: task.id,
    titulo: task.title,
    planejados: Math.max(1, task.pomodorosNeeded || 1),
    feitos: task.pomodorosCompleted || 0,
    minutos: task.timeSpentMinutes || 0,
    concluida: task.completed,
  }
}

function resumo(tarefas: Tarefa[]) {
  const feitas = tarefas.filter((t) => t.concluida).length
  const pomodoros = tarefas.reduce((soma, t) => soma + t.feitos, 0)
  const planejados = tarefas.reduce((soma, t) => soma + t.planejados, 0)
  return `${feitas} de ${tarefas.length} concluídas, ${pomodoros} de ${planejados} pomodoros.`
}

interface TasksChapterProps {
  celular?: boolean
  list: ReturnType<typeof useTasks>
  sync: ReturnType<typeof useSessionSync>
  guestImport: ReturnType<typeof useGuestImport>
  userId?: string
  focusMinutes: number
  activeTaskId: string | null
  setActiveTask: (id: string | null) => void
}

export function TasksChapter({ celular = false, list, sync, guestImport, userId, focusMinutes, activeTaskId, setActiveTask }: TasksChapterProps) {
  const tarefas = useMemo(() => list.items.map(paraTarefa), [list.items])

  return (
    <section
      id="tasks-section"
      className={celular ? "r-tela__miolo" : "r-secao scroll-mt-6"}
      aria-labelledby="tasks-title"
    >
      <div>
        <Capitulo numero="02" rotulo="Tarefas" titulo="O caminho de hoje" id="tasks-title">
          {celular ? null : resumo(tarefas)}
        </Capitulo>
      </div>
      {guestImport.offer && (
        <div role="region" aria-label="Importar tarefas de visitante">
          <p>
            Você tem {guestImport.offer.valid.length} {guestImport.offer.valid.length === 1 ? "tarefa criada" : "tarefas criadas"} como
            visitante neste navegador. Importar leva para a sua conta; adiar mantém tudo como está.
          </p>
          <ul>
            {guestImport.offer.valid.slice(0, 5).map(task => <li key={task.id}>{task.title}</li>)}
            {guestImport.offer.valid.length > 5 && <li>e mais {guestImport.offer.valid.length - 5}…</li>}
          </ul>
          {guestImport.offer.invalid > 0 && <p>{guestImport.offer.invalid} não podem ser importadas porque fogem dos limites da conta.</p>}
          <Botao onClick={guestImport.importTasks} disabled={guestImport.running}>{guestImport.running ? "Importando…" : "Importar"}</Botao>
          <Botao variante="travessao" onClick={guestImport.defer} disabled={guestImport.running}>Adiar</Botao>
        </div>
      )}
      {guestImport.error && <p role="alert">{guestImport.error}</p>}
      {list.error && <p role="alert">{list.error}</p>}
      {sync.invalid > 0 && <p role="alert">{sync.invalid === 1 ? "Um ciclo foi recusado pela API e ficou guardado neste navegador." : `${sync.invalid} ciclos foram recusados pela API e ficaram guardados neste navegador.`}</p>}
      {sync.failure && <p role="alert">{sync.failure === "auth" ? "Sua sessão expirou. Entre de novo para salvar os ciclos concluídos." : "Um ciclo concluído ainda não foi salvo na sua conta."} <Botao variante="travessao" onClick={sync.retry}>Tentar novamente</Botao></p>}
      {list.loading ? <p role="status">Carregando tarefas…</p> : list.unavailable ? (
        <Botao variante="contorno" onClick={list.reload}>Recarregar tarefas</Botao>
      ) : (
        <fieldset disabled={list.saving} className="m-0 min-w-0 border-0 p-0">
          <ListaDeTarefas
            tarefas={tarefas}
            ativaId={activeTaskId}
            onFocar={id => setActiveTask(activeTaskId === id ? null : id)}
            onAlternar={async id => {
              const task = list.items.find(t => t.id === id)
              if (task && await list.update(id, { completed: !task.completed }) && !task.completed && id === activeTaskId) setActiveTask(null)
            }}
            onEditarMeta={(id, meta) => list.update(id, { pomodorosNeeded: meta })}
            onRegistrar={id => {
              const task = list.items.find(t => t.id === id)
              if (!task) return
              // Conta: o registro manual passa pela mesma operação do timer, e a API soma tudo uma vez.
              if (userId) {
                sync.record({ id: crypto.randomUUID(), type: "focus", durationMinutes: focusMinutes, taskId: id })
              } else {
                void list.update(id, {
                  pomodorosCompleted: Math.min(task.pomodorosNeeded, task.pomodorosCompleted + 1),
                  timeSpentMinutes: task.timeSpentMinutes + focusMinutes,
                })
              }
            }}
            onExcluir={async id => {
              if (await list.remove(id) && id === activeTaskId) setActiveTask(null)
            }}
            onAdicionar={list.add}
          />
        </fieldset>
      )}
      <p role="status" aria-live="polite">{list.notice}</p>
    </section>
  )
}
