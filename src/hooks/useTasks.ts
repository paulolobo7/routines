"use client"

import { useEffect, useRef, useState } from "react"
import { ApiError, recordTaskFocus, tasksApi, type UpdateTaskPayload } from "@/lib/api"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
import type { Task } from "@/types"
import { useStorage } from "./useStorage"

// O componente que chama este hook usa a conta como key.
export function useTasks(userId: string | undefined, sessionPending: boolean) {
  const [local, setLocal] = useStorage<Task[]>({ key: LOCAL_STORAGE_KEYS.tasks, initialValue: [] })
  const [remote, setRemote] = useState<Task[] | null>(null)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const reload = () => setRevision(n => n + 1)
  type Focus = { taskId: string; minutes: number; cycleId: string }
  const [pendingFocus, setPendingFocus] = useStorage<Focus[]>({ key: "routines:pending-focus:" + (userId ?? "guest"), initialValue: [] })
  const [focusFailed, setFocusFailed] = useState(false)

  useEffect(() => {
    const cycle = pendingFocus?.[0]
    if (!cycle || focusFailed || !userId || saving) return
    let current = true
    // Recebe o ciclo como parâmetro: o TypeScript não mantém o estreitamento dentro da função.
    async function send(focus: Focus) {
      try {
        await recordTaskFocus(focus.taskId, focus.minutes, focus.cycleId)
      } catch (cause) {
        if (!(cause instanceof ApiError && cause.code === "SESSION_ALREADY_RECORDED")) {
          if (current) setFocusFailed(true)
          return
        }
      }
      if (current) {
        setPendingFocus(items => (items ?? []).filter(item => item.cycleId !== focus.cycleId))
        setRevision(n => n + 1)
      }
    }
    void send(cycle)
    return () => { current = false }
  }, [userId, pendingFocus, focusFailed, saving, setPendingFocus])

  function finishFocus(taskId: string, minutes: number, cycleId: string) {
    setPendingFocus(items => [...(items ?? []), { taskId, minutes, cycleId }])
  }

  useEffect(() => {
    if (!userId) return
    let current = true
    setError("")
    setRemote(null)
    tasksApi.list().then(items => {
      if (current) setRemote(items)
    }).catch(() => {
      if (current) setError("Não foi possível carregar suas tarefas.")
    })
    return () => { current = false }
  }, [userId, revision])

  async function write(operation: () => Promise<void>, message: string) {
    if (busy.current || sessionPending || (userId && !remote)) return false
    busy.current = true
    setSaving(true)
    setError("")
    setNotice("")
    try {
      await operation()
      setNotice(message)
      return true
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 401
        ? "Sua sessão expirou. Entre novamente para salvar."
        : "Não foi possível salvar a alteração. Tente novamente.")
      return false
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  function add(title: string) {
    return write(async () => {
      if (userId) {
        const task = await tasksApi.create({ title, pomodorosNeeded: 1 })
        setRemote(items => [...(items ?? []), task])
      } else {
        const task = { id: Date.now().toString(), title, pomodorosNeeded: 1, pomodorosCompleted: 0,
          completed: false, timeSpentMinutes: 0, createdAt: new Date() }
        setLocal(items => [...(items ?? []), task])
      }
    }, "Tarefa adicionada.")
  }

  function update(id: string, patch: UpdateTaskPayload) {
    return write(async () => {
      if (userId) {
        const task = await tasksApi.update(id, patch)
        setRemote(items => (items ?? []).map(item => item.id === id ? task : item))
      } else {
        setLocal(items => (items ?? []).map(item => item.id === id ? { ...item, ...patch } : item))
      }
    }, "Tarefa atualizada.")
  }

  function remove(id: string) {
    return write(async () => {
      if (userId) {
        await tasksApi.remove(id)
        setRemote(items => (items ?? []).filter(item => item.id !== id))
      } else {
        setLocal(items => (items ?? []).filter(item => item.id !== id))
      }
    }, "Tarefa excluída.")
  }

  return { items: sessionPending ? [] : (userId ? remote : local) ?? [], saving, error, notice,
    loading: sessionPending || Boolean(userId && !remote && !error), unavailable: Boolean(userId && !remote),
    add, update, remove, reload, finishFocus, focusFailed, retryFocus: () => setFocusFailed(false) }
}
