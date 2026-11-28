"use client"

import { useMemo } from "react"
import { Capitulo } from "@/components/routines/capitulo"
import { ListaDeTarefas, type Tarefa } from "@/components/routines/lista-de-tarefas"
import { useActiveTask } from "@/hooks/useActiveTask"
import { useSettings } from "@/hooks/useSettings"
import { useStorage } from "@/hooks/useStorage"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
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

// Capítulo 02 da Tela Foco: "O caminho de hoje", ligado às tarefas do localStorage.
// Na tela do celular, o capítulo vem sem a frase de resumo, como na Tela Celular.
export function TasksChapter({ celular = false }: { celular?: boolean }) {
  const [tasks, setTasks] = useStorage<Task[]>({ key: LOCAL_STORAGE_KEYS.tasks, initialValue: [] })
  const { activeTaskId, setActiveTask } = useActiveTask()
  const { settings } = useSettings()

  const tarefas = useMemo(() => (tasks ?? []).map(paraTarefa), [tasks])

  const atualiza = (id: string, muda: (task: Task) => Task) =>
    setTasks((prev) => (prev ?? []).map((task) => (task.id === id ? muda(task) : task)))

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
      <ListaDeTarefas
        tarefas={tarefas}
        ativaId={activeTaskId}
        onFocar={(id) => setActiveTask(activeTaskId === id ? null : id)}
        onAlternar={(id) => {
          const task = tasks?.find((t) => t.id === id)
          if (task && !task.completed && activeTaskId === id) setActiveTask(null)
          atualiza(id, (t) => ({ ...t, completed: !t.completed }))
        }}
        onRegistrar={(id) =>
          atualiza(id, (t) => ({
            ...t,
            pomodorosCompleted: Math.min(t.pomodorosNeeded || 1, (t.pomodorosCompleted || 0) + 1),
            timeSpentMinutes: (t.timeSpentMinutes || 0) + settings.focusDuration,
          }))
        }
        onExcluir={(id) => {
          setTasks((prev) => (prev ?? []).filter((t) => t.id !== id))
          if (activeTaskId === id) setActiveTask(null)
        }}
        onAdicionar={(titulo) =>
          setTasks((prev) => [
            ...(prev ?? []),
            {
              id: Date.now().toString(),
              title: titulo,
              pomodorosNeeded: 1,
              pomodorosCompleted: 0,
              timeSpentMinutes: 0,
              completed: false,
              createdAt: new Date(),
            },
          ])
        }
      />
    </section>
  )
}
