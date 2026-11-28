import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { TimerMode } from "@/types";
import { useNotification } from "@/hooks/useNotification";
import { useSettings } from "./useSettings";

interface UseTimerReturn {
    secondsLeft: number;
    isRunning: boolean;
    currentMode: TimerMode;

    start: () => void;
    pause: () => void;
    reset: () => void;
    switchMode: (mode: TimerMode) => void;
    // Arrastar o sol: define o tempo restante e pausa a contagem até soltar.
    dragTo: (secondsLeft: number) => void;
    endDrag: () => void;

    // Focos concluídos no ciclo atual (0 a 4); com 4 vem a pausa longa.
    cycleCount: number;

    totalSeconds: number;
    progressPercentage: number;
}

function createCycleId(): string {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

    // Em redes locais HTTP, getRandomValues também está disponível fora de contexto seguro.
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function useTimer(
    initialMode: TimerMode = 'focus',
    onComplete?: (mode: TimerMode, durationMinutes: number, clientSessionId: string) => void
): UseTimerReturn {
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [currentMode, setCurrentMode] = useState<TimerMode>(initialMode);

    const [isDragging, setIsDragging] = useState(false);
    // Focos concluídos no ciclo: decide a pausa longa e acende as lanternas.
    const [cycleCount, setCycleCount] = useState(0);

    const cycleIdRef = useRef<string | null>(null);
    const onCompleteRef = useRef(onComplete);
    useEffect(() => { onCompleteRef.current = onComplete; });

    const { settings } = useSettings();

    const totalSeconds = useMemo(() => {
        if (!settings) {
            return currentMode === 'focus' ? 25 * 60 
                 : currentMode === 'shortBreak' ? 5 * 60 
                 : 15 * 60;
        }

        if (currentMode === 'focus') {
            return (settings.focusDuration || 25) * 60;
        } else if (currentMode === 'shortBreak') {
            return (settings.shortBreakDuration || 5) * 60;
        } else {
            return (settings.longBreakDuration || 15) * 60;
        }
    }, [settings, currentMode]);

    // ─── FIX: Depende de currentMode ALÉM de totalSeconds ───
    // Antes: se dois modos tinham a mesma duração (ex: foco 25min, pausa longa 25min),
    // totalSeconds não mudava e o efeito não disparava → timer continuava contando.
    // Agora: currentMode na dependência garante que o reset acontece em TODA troca de modo.
    useEffect(() => {
        setSecondsLeft(totalSeconds);
        setIsRunning(false);
        cycleIdRef.current = null;
    }, [totalSeconds, currentMode]);

    useEffect(() => {
        if (!isRunning || isDragging) return;

        const interval = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev <= 1) {
                    setIsRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning, isDragging]);

    const { notify } = useNotification();

    // Lógica de conclusão e transição automática
    useEffect(() => {
        const clientSessionId = cycleIdRef.current;
        if (!clientSessionId) return;

        if (secondsLeft === 0 && totalSeconds > 0 && !isDragging) {
            cycleIdRef.current = null;
            setIsRunning(false);

            const mensagem = currentMode === 'focus'
                ? 'Pausa merecida! Descanse um pouco antes de voltar ao trabalho.'
                : 'Tempo esgotado! Vamos para a próxima atividade.';

            notify({
                title: 'Sessão Concluída',
                message: mensagem
            });

            onCompleteRef.current?.(currentMode, totalSeconds / 60, clientSessionId);

            // Transição automática de modo
            if (currentMode === 'focus') {
                const done = Math.min(4, cycleCount + 1);
                setCycleCount(done);
                setCurrentMode(done >= 4 ? 'longBreak' : 'shortBreak');
            } else {
                if (currentMode === 'longBreak') setCycleCount(0);
                setCurrentMode('focus');
            }
        }
    }, [secondsLeft, currentMode, notify, totalSeconds, isDragging, cycleCount]);

    const start = useCallback(() => {
        cycleIdRef.current ??= createCycleId();
        setIsRunning(true);
    }, []);

    const pause = useCallback(() => setIsRunning(false), []);

    const reset = useCallback(() => {
        setSecondsLeft(totalSeconds);
        setIsRunning(false);
        cycleIdRef.current = null;
    }, [totalSeconds]);

    const switchMode = useCallback((mode: TimerMode) => {
        setCurrentMode(mode);
        setIsRunning(false);
    }, []);

    // Arrastar até o fim conclui a sessão; o tempo registrado é a sessão inteira, como no design.
    const dragTo = useCallback((seconds: number) => {
        cycleIdRef.current ??= createCycleId();
        setIsDragging(true);
        setSecondsLeft(Math.min(totalSeconds, Math.max(0, Math.round(seconds))));
    }, [totalSeconds]);

    const endDrag = useCallback(() => setIsDragging(false), []);

    const progressPercentage = totalSeconds > 0 
        ? 100 - (secondsLeft / totalSeconds) * 100 
        : 0;

    return {
        secondsLeft,
        isRunning,
        currentMode,
        start,
        pause,
        reset,
        switchMode,
        dragTo,
        endDrag,
        cycleCount,
        totalSeconds,
        progressPercentage
    };
}

export type { UseTimerReturn };
