'use client'
import { useCallback, useEffect, useState } from "react"
import { ApiError, settingsApi, type AccountSettings } from "@/lib/api"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
import type { TimerSettings } from "@/types"
import { useStorage } from "./useStorage"

export const DEFAULT_SETTINGS: TimerSettings = {
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
}

export const TIMER_DURATION_LIMITS = {
    min: 1,
    max: 180,
} as const

function clampDuration(minutes: number): number {
    if (!Number.isFinite(minutes)) return TIMER_DURATION_LIMITS.min
    return Math.min(
        TIMER_DURATION_LIMITS.max,
        Math.max(TIMER_DURATION_LIMITS.min, Math.round(minutes))
    )
}

function clampAll(settings: TimerSettings): TimerSettings {
    return {
        focusDuration: clampDuration(settings.focusDuration),
        shortBreakDuration: clampDuration(settings.shortBreakDuration),
        longBreakDuration: clampDuration(settings.longBreakDuration),
    }
}

// Visitante: ajustes no navegador. Conta: ajustes e fuso vêm da API e valem em qualquer dispositivo.
// Chamado uma vez no painel; o resultado é repassado ao timer, ao painel e ao registro manual.
export function useSettings(userId?: string) {
    const [local, setLocal] = useStorage<TimerSettings>({
        key: LOCAL_STORAGE_KEYS.settings,
        initialValue: DEFAULT_SETTINGS
    })
    const [remote, setRemote] = useState<AccountSettings | null>(null)
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)
    const [revision, setRevision] = useState(0)

    useEffect(() => {
        if (!userId) return
        let current = true
        setError("")
        settingsApi.get()
            .then(data => { if (current) setRemote(data) })
            .catch(() => { if (current) setError("Não foi possível carregar os ajustes da conta.") })
        return () => { current = false }
    }, [userId, revision])

    const browser: TimerSettings = { ...DEFAULT_SETTINGS, ...local }
    const settings: TimerSettings = userId
        ? remote
            ? { focusDuration: remote.focusDuration, shortBreakDuration: remote.shortBreakDuration, longBreakDuration: remote.longBreakDuration }
            : DEFAULT_SETTINGS
        : browser

    // Devolve true quando salvou; no erro, `error` explica.
    const save = useCallback(async (draft: TimerSettings) => {
        const next = clampAll(draft)
        if (!userId) {
            setLocal(next)
            return true
        }
        if (!remote || saving) return false
        setSaving(true)
        setError("")
        try {
            setRemote(await settingsApi.put({ ...next, timezone: remote.timezone }))
            return true
        } catch (cause) {
            setError(cause instanceof ApiError && cause.status === 401
                ? "Sua sessão expirou. Entre novamente para salvar."
                : "Não foi possível salvar os ajustes. Tente novamente.")
            return false
        } finally {
            setSaving(false)
        }
    }, [userId, remote, saving, setLocal])

    return {
        settings,
        browserSettings: browser,
        timezone: remote?.timezone,
        loading: Boolean(userId) && !remote && !error,
        unavailable: Boolean(userId) && !remote,
        saving,
        error,
        reload: () => setRevision(n => n + 1),
        save,
    }
}
