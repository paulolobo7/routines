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
  const [failed, setFailed] = useState(false)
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
  const head = queue[0]
  useEffect(() => {
    if (!active || !loaded || !head || failed || paused || !userId) return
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
        // 409: a API já tem este ciclo, então basta confirmar.
        if (!(cause instanceof ApiError && cause.code === "SESSION_ALREADY_RECORDED")) {
          if (current) setFailed(true)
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
  }, [active, loaded, head, failed, paused, userId, update])

  return { stats, statsError, record, failed, retry: () => setFailed(false), pending: queue.length }
}
