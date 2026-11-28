"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { StatsCards } from "@/components/stats-card"
import { TaskList } from "@/components/task-list"
import { SettingsModal } from "@/components/settings-modal"
import { DashboardHeader } from "@/components/dashboard-header"
import { MobileNavigation } from "@/components/mobile-navigation"
import { ArcoDoSol } from "@/components/routines/arco-do-sol"
import { Aviso } from "@/components/routines/aviso"
import { Botao } from "@/components/routines/botao"
import { Capitulo } from "@/components/routines/capitulo"
import { Cenario } from "@/components/routines/cenario"
import { Lanternas } from "@/components/routines/lanternas"
import { MODO_DO_TIMER, TIMER_DO_MODO, type Modo } from "@/components/routines/modo"
import { TarefaEmFoco } from "@/components/routines/tarefa-em-foco"
import { TrilhaDeModos } from "@/components/routines/trilha-de-modos"
import { useTimer } from "@/hooks/useTimer"
import { useStats } from "@/hooks/useStats"
import { useActiveTask } from "@/hooks/useActiveTask"
import { useNotification } from "@/hooks/useNotification"
import { useSettings } from "@/hooks/useSettings"
import { useStorage } from "@/hooks/useStorage"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
import type { Task, TimerMode } from "@/types"

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return "Boa madrugada"
  if (hour < 12) return "Bom dia"
  if (hour < 18) return "Boa tarde"
  return "Boa noite"
}

// Título e frase de cada modo (Voz e texto do design).
const TITULO: Record<Modo, string> = {
  foco: "Hora de focar",
  curta: "Respire um pouco",
  longa: "Descanse sem pressa",
}

const FRASE: Record<Modo, string> = {
  foco: "Escolha uma tarefa, silencie o resto e acompanhe o sol até o outro lado.",
  curta: "Levante, beba água e deixe os olhos descansarem.",
  longa: "Quatro ciclos feitos. Afaste-se da tela por um tempo.",
}

interface AvisoDeSessao {
  modo: Modo
  titulo: string
  texto: string
  acao: string
}

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("timer-section")
  const [aviso, setAviso] = useState<AvisoDeSessao | null>(null)
  const [tasks] = useStorage<Task[]>({
    key: LOCAL_STORAGE_KEYS.tasks,
    initialValue: [],
  })

  const { recordSession, stats } = useStats()
  const { activeTaskId } = useActiveTask()
  const { requestPermission } = useNotification()
  const { settings } = useSettings()

  const duracoes = useMemo<Record<Modo, number>>(
    () => ({
      foco: settings.focusDuration,
      curta: settings.shortBreakDuration,
      longa: settings.longBreakDuration,
    }),
    [settings]
  )

  const [cycleBefore, setCycleBefore] = useState(0)

  const handleSessionComplete = useCallback(
    (mode: TimerMode, minutes: number, clientSessionId: string) => {
      recordSession(mode, minutes, clientSessionId, activeTaskId ?? undefined)

      // Aviso de fim de sessão com o recorte da paisagem do próximo modo.
      if (mode === "focus") {
        const feitas = Math.min(4, cycleBefore + 1)
        const proximo: Modo = feitas >= 4 ? "longa" : "curta"
        setAviso({
          modo: proximo,
          titulo: "Sessão concluída",
          texto: (feitas >= 4 ? "Quatro lanternas acesas. " : "") + `${duracoes[proximo]} minutos de pausa.`,
          acao: "Começar a pausa",
        })
      } else {
        setAviso({
          modo: "foco",
          titulo: "Pausa encerrada",
          texto: "Pronto para o próximo ciclo.",
          acao: "Voltar ao foco",
        })
      }
    },
    [recordSession, activeTaskId, cycleBefore, duracoes]
  )

  const timer = useTimer("focus", handleSessionComplete)
  const { isRunning, start, pause, reset, switchMode, secondsLeft, totalSeconds, cycleCount } = timer
  const modo = MODO_DO_TIMER[timer.currentMode]

  useEffect(() => {
    setCycleBefore(cycleCount)
  }, [cycleCount])

  useEffect(() => {
    void requestPermission()
  }, [requestPermission])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visibleEntry?.target.id) {
          setActiveSection(visibleEntry.target.id)
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.2, 0.45, 0.7] }
    )

    const sectionIds = ["timer-section", "tasks-section", "stats-section"]
    sectionIds.forEach((sectionId) => {
      const element = document.getElementById(sectionId)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  const alternar = useCallback(() => {
    setAviso(null)
    if (isRunning) pause()
    else start()
  }, [isRunning, pause, start])

  const trocarModo = useCallback(
    (novo: Modo) => {
      setAviso(null)
      switchMode(TIMER_DO_MODO[novo])
    },
    [switchMode]
  )

  // Atalhos: Espaço inicia ou pausa, R reinicia, 1 a 3 trocam o modo. Ignora campos e botões.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isSettingsOpen) return
      const target = event.target as HTMLElement | null
      if (target?.closest?.("input,textarea,select,button,[role=button],[role=slider],[contenteditable=true]")) return

      if (event.code === "Space") {
        event.preventDefault()
        alternar()
      } else if (event.key === "r" || event.key === "R") {
        reset()
      } else {
        const novo = ({ "1": "foco", "2": "curta", "3": "longa" } as const)[event.key as "1" | "2" | "3"]
        if (novo) trocarModo(novo)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [alternar, reset, trocarModo, isSettingsOpen])

  const scrollToSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" })
  }, [])

  const greeting = useMemo(() => getGreeting(), [])
  const activeTask = useMemo(
    () => tasks?.find((task) => task.id === activeTaskId && !task.completed) ?? null,
    [activeTaskId, tasks]
  )

  const rotuloBotao = isRunning ? "Pausar" : secondsLeft < totalSeconds ? "Continuar" : "Começar a sessão"

  return (
    <div className={`min-h-screen bg-background text-foreground r-modo-${modo}`}>
      {/* 01 · Abertura da Tela Foco: paisagem viva, título do modo e Arco do sol. */}
      <div id="timer-section" className="r-abertura">
        <Cenario
          modo={modo}
          astro={false}
          veu="esquerda"
          paralaxe
          progresso={(1 - secondsLeft / Math.max(1, totalSeconds)) * 0.55}
          className="r-abertura__cena"
        >
          <DashboardHeader
            activeSection={activeSection}
            onNavigate={scrollToSection}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
          <div className="r-abertura__grade">
            <div className="r-abertura__esq">
              <div key={modo} className="r-abertura__entra">
                <Capitulo numero="01" rotulo={greeting} titulo={TITULO[modo]} grande nivel="h1">
                  {FRASE[modo]}
                </Capitulo>
              </div>
              <TrilhaDeModos modo={modo} duracoes={duracoes} onMudar={trocarModo} />
              <TarefaEmFoco
                titulo={activeTask?.title}
                feitos={activeTask?.pomodorosCompleted}
                planejados={activeTask?.pomodorosNeeded}
              />
              <div className="r-abertura__acoes">
                <Botao tamanho="grande" seta={!isRunning} icone={isRunning ? "pausa" : undefined} onClick={alternar}>
                  {rotuloBotao}
                </Botao>
                <Botao variante="travessao" onClick={reset}>
                  Reiniciar
                </Botao>
              </div>
              <Lanternas feitas={cycleCount} />
              <p className="r-abertura__dica">
                Arraste o sol para adiantar ou voltar. Espaço inicia ou pausa, R reinicia, 1 a 3 trocam o modo.
              </p>
            </div>
            <div className="r-abertura__dir">
              <ArcoDoSol
                modo={modo}
                total={totalSeconds}
                restante={secondsLeft}
                emAndamento={isRunning}
                onArrastar={timer.dragTo}
                onSoltar={timer.endDrag}
              />
            </div>
          </div>
        </Cenario>
        {aviso ? (
          <div className="r-abertura__aviso" key={aviso.titulo + stats.focusSessionsToday}>
            <Aviso
              modo={aviso.modo}
              titulo={aviso.titulo}
              acao={aviso.acao}
              onAcao={() => {
                setAviso(null)
                start()
              }}
              onFechar={() => setAviso(null)}
            >
              {aviso.texto}
            </Aviso>
          </div>
        ) : null}
      </div>

      {/* 02 e 03 ainda nos componentes antigos; as próximas fatias trazem os capítulos do design. */}
      <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-8 px-4 py-6 pb-28 sm:px-6 sm:py-8 md:pb-12 lg:px-8">
        <section id="tasks-section" className="min-w-0 scroll-mt-24" aria-labelledby="tasks-title">
          <TaskList />
        </section>

        <section id="stats-section" className="min-w-0 scroll-mt-24" aria-labelledby="stats-title">
          <h2 id="stats-title" className="mb-4 text-xl text-foreground">
            Estatísticas de foco
          </h2>
          <StatsCards stats={stats} />
        </section>
      </main>

      <MobileNavigation activeSection={activeSection} onNavigate={scrollToSection} />

      <SettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        isTimerRunning={timer.isRunning}
        onPauseTimer={timer.pause}
      />
    </div>
  )
}
