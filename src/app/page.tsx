"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { TasksChapter } from "@/components/tasks-chapter"
import { WeekChapter } from "@/components/week-chapter"
import { Marca } from "@/components/routines/marca"
import { SettingsPanel } from "@/components/settings-panel"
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
import { useStats, type StatsData } from "@/hooks/useStats"
import { useActiveTask } from "@/hooks/useActiveTask"
import { useEhCelular } from "@/hooks/useEhCelular"
import { useNotification } from "@/hooks/useNotification"
import { useSettings } from "@/hooks/useSettings"
import { useSession } from "@/lib/auth-client"
import { useTasks } from "@/hooks/useTasks"
import { useSessionSync } from "@/hooks/useSessionSync"
import { useGuestImport } from "@/hooks/useGuestImport"
import { LOCAL_STORAGE_KEYS } from "@/lib/constants"
import type { TimerMode } from "@/types"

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

const STATS_VAZIAS: StatsData = {
  focusTimeToday: "0m",
  sessionsToday: 0,
  focusSessionsToday: 0,
  streak: 0,
  averagePerDay: "0m",
  last7Days: Array.from({ length: 7 }, (_, i) => ({
    day: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString("pt-BR", { weekday: "short" }),
    minutes: 0,
  })),
}

interface AvisoDeSessao {
  modo: Modo
  titulo: string
  texto: string
  acao: string
}

export default function Home() {
  const { data: session, isPending } = useSession()
  return <Dashboard key={session?.user.id ?? "guest"} userId={session?.user.id} sessionPending={isPending} />
}

function Dashboard({ userId, sessionPending }: { userId?: string; sessionPending: boolean }) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("timer-section")
  // No celular cada seção é uma tela; a Barra móvel troca entre elas.
  const ehCelular = useEhCelular()
  const [telaCelular, setTelaCelular] = useState("timer-section")
  const [aviso, setAviso] = useState<AvisoDeSessao | null>(null)
  // O painel de ajustes abre sobre a abertura, como na Tela Foco.
  const [abertura, setAbertura] = useState<HTMLDivElement | null>(null)
  const taskList = useTasks(userId, sessionPending)
  const tasks = taskList.items
  // Conta: ciclos e pausas vão para a API e a Semana vem dela. Visitante: histórico local.
  const sync = useSessionSync(userId, sessionPending, taskList.saving, taskList.reload)
  const guest = useStats()
  const recordSession = guest.recordSession
  const recordAccount = sync.record
  const stats = userId ? (sync.stats ?? STATS_VAZIAS) : guest.stats
  const { activeTaskId, setActiveTask } = useActiveTask(userId)
  const { reload: reloadTasks } = taskList
  const guestImport = useGuestImport(
    userId,
    !sessionPending && !taskList.loading && !taskList.unavailable,
    useCallback((idMap: Record<string, string>) => {
      // Preserva a tarefa ativa do visitante: o id local vira o id da conta.
      try {
        const guestActive = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.activeTask) ?? "null")
        if (typeof guestActive === "string" && idMap[guestActive] && !activeTaskId) setActiveTask(idMap[guestActive])
      } catch {}
      reloadTasks()
    }, [activeTaskId, setActiveTask, reloadTasks]),
  )
  const { requestPermission } = useNotification()
  const settingsState = useSettings(userId)
  const { settings } = settingsState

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
      const taskId = tasks.find(task => task.id === activeTaskId && !task.completed)?.id
      if (userId) {
        recordAccount({ id: clientSessionId, type: mode, durationMinutes: minutes, taskId: mode === "focus" ? taskId : undefined })
      } else {
        recordSession(mode, minutes, clientSessionId, taskId, true)
      }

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
    [recordSession, activeTaskId, cycleBefore, duracoes, tasks, userId, recordAccount]
  )

  const timer = useTimer(settings, "focus", handleSessionComplete)
  const { isRunning, start, pause, reset, switchMode, secondsLeft, totalSeconds, cycleCount } = timer
  const modo = MODO_DO_TIMER[timer.currentMode]

  useEffect(() => {
    setCycleBefore(cycleCount)
  }, [cycleCount])

  useEffect(() => {
    void requestPermission()
  }, [requestPermission])

  useEffect(() => {
    if (ehCelular) return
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
  }, [ehCelular])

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

  const navegar = (secao: string) => (ehCelular ? setTelaCelular(secao) : scrollToSection(secao))

  const cabecalho = (
    <DashboardHeader
      activeSection={ehCelular ? telaCelular : activeSection}
      onNavigate={navegar}
      onOpenSettings={() => setIsSettingsOpen(true)}
    />
  )

  const trilha = <TrilhaDeModos modo={modo} duracoes={duracoes} onMudar={trocarModo} />

  const arco = (
    <ArcoDoSol
      modo={modo}
      total={totalSeconds}
      restante={secondsLeft}
      emAndamento={isRunning}
      onArrastar={timer.dragTo}
      onSoltar={timer.endDrag}
    />
  )

  const tarefaEmFoco = (
    <TarefaEmFoco
      titulo={activeTask?.title}
      feitos={activeTask?.pomodorosCompleted}
      planejados={activeTask?.pomodorosNeeded}
    />
  )

  const reiniciar = (
    <Botao variante="travessao" onClick={reset}>
      Reiniciar
    </Botao>
  )

  const avisoDeSessao = aviso ? (
    <Aviso
      key={aviso.titulo + stats.focusSessionsToday}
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
  ) : null

  const painelDeAjustes = (
    <SettingsPanel
      aberto={isSettingsOpen}
      onFechar={() => setIsSettingsOpen(false)}
      container={abertura}
      state={settingsState}
      onSalvo={() => {
        setAviso(null)
        pause()
        reset()
      }}
    />
  )

  if (ehCelular) {
    // Tela Celular: timer, tarefas e semana como telas separadas, com a Barra móvel fixa.
    return (
      <div className={`r-celular r-modo-${modo}`} ref={setAbertura}>
        {telaCelular === "timer-section" ? (
          <div id="timer-section" className="r-tela">
            <Cenario modo={modo} astro={false} veu="topo" ajuste="xMaxYMax slice" className="r-tela__faixa">
              {cabecalho}
              <div className="r-tela__ceu">
                {trilha}
                {arco}
              </div>
            </Cenario>
            <div className="r-tela__miolo">
              <Botao
                tamanho="grande"
                className="r-botao--cheio"
                seta={!isRunning}
                icone={isRunning ? "pausa" : undefined}
                onClick={alternar}
              >
                {isRunning ? "Pausar" : "Começar a sessão"}
              </Botao>
              <div className="r-tela__linha">
                <Lanternas feitas={cycleCount} />
                {reiniciar}
              </div>
              {/* O aviso de fim de sessão ocupa o lugar da tarefa em foco. */}
              {avisoDeSessao ?? tarefaEmFoco}
            </div>
          </div>
        ) : (
          <div className="r-tela">
            {cabecalho}
            {telaCelular === "tasks-section" ? <TasksChapter list={taskList} sync={sync} guestImport={guestImport} userId={userId} focusMinutes={settings.focusDuration} celular activeTaskId={activeTaskId} setActiveTask={setActiveTask} /> : <WeekChapter stats={stats} erro={Boolean(userId) && sync.statsError} celular />}
          </div>
        )}
        <MobileNavigation activeSection={telaCelular} onNavigate={setTelaCelular} />
        {painelDeAjustes}
      </div>
    )
  }

  return (
    <div className={`min-h-screen bg-background text-foreground r-modo-${modo}`}>
      {/* 01 · Abertura da Tela Foco: paisagem viva, título do modo e Arco do sol. */}
      <div id="timer-section" className="r-abertura" ref={setAbertura}>
        <Cenario
          modo={modo}
          astro={false}
          veu="esquerda"
          paralaxe
          progresso={(1 - secondsLeft / Math.max(1, totalSeconds)) * 0.55}
          className="r-abertura__cena"
        >
          {cabecalho}
          <div className="r-abertura__grade">
            <div className="r-abertura__esq">
              <div key={modo} className="r-abertura__entra">
                <Capitulo numero="01" rotulo={greeting} titulo={TITULO[modo]} grande nivel="h1">
                  {FRASE[modo]}
                </Capitulo>
              </div>
              {trilha}
              {tarefaEmFoco}
              <div className="r-abertura__acoes">
                <Botao tamanho="grande" seta={!isRunning} icone={isRunning ? "pausa" : undefined} onClick={alternar}>
                  {rotuloBotao}
                </Botao>
                {reiniciar}
              </div>
              <Lanternas feitas={cycleCount} />
              <p className="r-abertura__dica">
                Arraste o sol para adiantar ou voltar. Espaço inicia ou pausa, R reinicia, 1 a 3 trocam o modo.
              </p>
            </div>
            <div className="r-abertura__dir">{arco}</div>
          </div>
        </Cenario>
        {avisoDeSessao ? <div className="r-abertura__aviso">{avisoDeSessao}</div> : null}
      </div>

      {/* 02 · Tarefas */}
      <TasksChapter list={taskList} sync={sync} guestImport={guestImport} userId={userId} focusMinutes={settings.focusDuration} activeTaskId={activeTaskId} setActiveTask={setActiveTask} />

      {/* 03 · Semana */}
      <WeekChapter stats={stats} erro={Boolean(userId) && sync.statsError} />

      <footer className="r-rodape">
        <Marca size={28} />
        <span>Uma rotina clara, uma sessão por vez.</span>
      </footer>

      {painelDeAjustes}
    </div>
  )
}
