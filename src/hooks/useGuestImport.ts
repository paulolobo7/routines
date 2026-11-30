"use client"

import { useCallback, useEffect, useState } from "react"
import { ApiError, tasksApi } from "@/lib/api"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
import {
  idsKey, isImportable, removeImportedTasks, readImportState, toBatches, writeImportState,
} from "@/lib/guest-import"
import type { Task } from "@/types"

// Oferece levar para a conta as tarefas criadas como visitante neste navegador.
// ready: a conta já foi identificada e a lista dela carregou.
export function useGuestImport(
  userId: string | undefined,
  ready: boolean,
  onImported: (idMap: Record<string, string>) => void,
) {
  const [offer, setOffer] = useState<{ valid: Task[]; invalid: number } | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState("")
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!userId || !ready) return
    const state = readImportState(userId)
    // Versões anteriores podiam deixar lotes já confirmados na lista do visitante.
    const pending = removeImportedTasks(LOCAL_STORAGE_KEYS.tasks, new Set(state.imported))
    const valid = pending.filter(isImportable)
    // Adiar vale para este conjunto de ids; uma tarefa nova de visitante volta a ser oferecida.
    setOffer(valid.length && idsKey(valid) !== state.deferred ? { valid, invalid: pending.length - valid.length } : null)
  }, [userId, ready, revision])

  const defer = useCallback(() => {
    if (!userId || !offer) return
    const state = readImportState(userId)
    writeImportState(userId, { ...state, deferred: idsKey(offer.valid) })
    setRevision(n => n + 1)
  }, [userId, offer])

  const importTasks = useCallback(async () => {
    if (!userId || !offer || running) return
    setRunning(true)
    setError("")
    try {
      for (const batch of toBatches(offer.valid)) {
        const result = await tasksApi.sync(batch)
        removeImportedTasks(LOCAL_STORAGE_KEYS.tasks, new Set(batch.map(task => task.id)))
        onImported(result.idMap)
      }
      setRevision(n => n + 1)
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 401
        ? "Sua sessão expirou. Entre novamente para importar."
        : "A importação parou. Tente novamente para importar as tarefas restantes.")
      setRevision(n => n + 1)
    } finally {
      setRunning(false)
    }
  }, [userId, offer, running, onImported])

  return { offer, running, error, importTasks, defer }
}
