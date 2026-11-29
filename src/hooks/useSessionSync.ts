"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError, sessionsApi, type SessionStats } from "@/lib/api"
import { readQueue, writeQueue, type PendingSession } from "@/lib/session-queue"

// Registra ciclos e pausas da conta na API e traz o resumo da Semana.
// Visitante não usa este hook: o histórico dele fica no navegador (useStats).
export function useSessionSync(
  userId: string | undefined,
  sessionPending: boolean,
  paused: boolean,
  onRecorded: () => void,
) {
  const [queue, setQueue] = useState<PendingSession[]>([])
  const [loaded, setLoaded] = useState(false)
  const [stats, setStats] = useState<SessionStats | null>(null)
  const [statsError, setStatsError] = useState(false)
  const [failure, setFailure] = useState<"retry" | "auth" | null>(null)
  const [revision, setRevision] = useState(0)
  const onRecordedRef = useRef(onRecorded)
  useEffect(() => { onRecordedRef.current = onRecorded })
  const active = Boolean(userId) && !sessionPending

  // Carrega a fila da conta ao entrar.
  useEffect(() => {
    if (!userId || sessionPending) return
    setQueue(readQueue(userId))
    setLoaded(true)
  }, [userId, sessionPending])

  const update = useCallback((change: (items: PendingSession[]) => PendingSession[]) => {
    if (!userId) return
    // Lê do armazenamento: a fila persistida é a fonte da verdade, e o estado só a espelha.
    const next = change(readQueue(userId))
    writeQueue(userId, next)
    setQueue(next)
  }, [userId])

  const record = useCallback((entry: Omit<PendingSession, "completedAt"> & { completedAt?: string }) => {
    update(items => items.some(item => item.id === entry.id)
      ? items
      : [...items, { ...entry, completedAt: entry.completedAt ?? new Date().toISOString() }])
  }, [update])

  // Resumo da Semana: ao entrar e depois de cada registro confirmado.
  useEffect(() => {
    if (!active) return
    let current = true
    setStatsError(false)
    sessionsApi.stats()
      .then(data => { if (current) setStats(data) })
      .catch(() => { if (current) setStatsError(true) })
    return () => { current = false }
  }, [active, revision])

  // Envia o primeiro item da fila. O mesmo UUID vai em todas as tentativas.
  const head = queue.find(item => !item.invalid)
  useEffect(() => {
    if (!active || !loaded || !head || failure || paused || !userId) return
    let current = true
    async function send(item: PendingSession) {
      try {
        await sessionsApi.record({
          clientSessionId: item.id,
          type: item.type,
          durationMinutes: item.durationMinutes,
          taskId: item.taskId,
        })
      } catch (cause) {
        const status = cause instanceof ApiError ? cause.status : 0
        const code = cause instanceof ApiError ? cause.code : ""
        // 409: a API já tem este ciclo, então basta confirmar e seguir.
        if (!(status === 409 && code === "SESSION_ALREADY_RECORDED")) {
          if (!current) return
          if (status === 404 && code === "TASK_NOT_FOUND") {
            // A tarefa foi excluída: reenvia sem vínculo, com o mesmo UUID. O foco ainda conta na Semana.
            update(items => items.map(entry => entry.id === item.id ? { ...entry, taskId: undefined } : entry))
          } else if (status === 400) {
            // Dados recusados: marca o item e deixa os demais seguirem.
            update(items => items.map(entry => entry.id === item.id ? { ...entry, invalid: true } : entry))
          } else if (status === 401) {
            // Preserva o item até a mesma conta autenticar de novo.
            setFailure("auth")
          } else {
            // Rede, 429 ou 5xx: mantém para nova tentativa com o mesmo UUID.
            setFailure("retry")
          }
          return
        }
      }
      if (!current) return
      update(items => items.filter(entry => entry.id !== item.id))
      setRevision(n => n + 1)
      onRecordedRef.current()
    }
    void send(head)
    return () => { current = false }
  }, [active, loaded, head, failure, paused, userId, update])

  return {
    stats, statsError, record, failure, retry: () => setFailure(null),
    pending: queue.filter(item => !item.invalid).length,
    invalid: queue.filter(item => item.invalid).length,
  }
}
