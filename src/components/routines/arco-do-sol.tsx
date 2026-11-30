"use client"

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { cn } from "@/lib/utils"
import { MODOS, type Modo } from "@/components/routines/modo"

interface ArcoDoSolProps {
  modo?: Modo
  // Segundos.
  total?: number
  restante?: number
  emAndamento?: boolean
  // Com onArrastar o sol vira um controle deslizante (passos de 15s; setas movem 1 min).
  onArrastar?: (restante: number) => void
  onSoltar?: (restante: number) => void
}

function tempo(segundos: number) {
  const m = Math.floor(segundos / 60)
  const s = Math.floor(segundos % 60)
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0")
}

const RAIO = 270
const X = 300
const Y = 300

// Relógio do Pomodoro: o sol nasce à esquerda e se põe à direita conforme a sessão avança.
export function ArcoDoSol({ modo = "foco", total = 1500, restante, emAndamento, onArrastar, onSoltar }: ArcoDoSolProps) {
  const rest = restante == null ? total : restante
  const pr = Math.min(1, Math.max(0, 1 - rest / total))
  const ang = Math.PI * (1 - pr)
  const sx = X + RAIO * Math.cos(ang)
  const sy = Y - RAIO * Math.sin(ang)
  const g = modo === "foco" ? "o" : "a"
  const estado = emAndamento ? "em andamento" : pr > 0 ? "pausad" + g : "pront" + g
  const ajustavel = typeof onArrastar === "function"

  const svg = useRef<SVGSVGElement>(null)
  const ultimo = useRef(rest)
  const [arrastando, setArrastando] = useState(false)

  function doPonteiro(e: PointerEvent) {
    const caixa = svg.current!.getBoundingClientRect()
    const k = 600 / caixa.width
    const x = (e.clientX - caixa.left) * k - X
    const y = Y - (e.clientY - caixa.top) * k
    const q = 1 - Math.atan2(Math.max(0, y), x) / Math.PI
    return Math.min(total, Math.max(0, Math.round(((1 - q) * total) / 15) * 15))
  }

  function leva(v: number) {
    ultimo.current = v
    onArrastar?.(v)
  }

  function pega(e: PointerEvent<SVGGElement>) {
    if (e.button > 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setArrastando(true)
    leva(doPonteiro(e))
  }

  function arrasta(e: PointerEvent<SVGGElement>) {
    if (arrastando) leva(doPonteiro(e))
  }

  function larga() {
    if (!arrastando) return
    setArrastando(false)
    onSoltar?.(ultimo.current)
  }

  function tecla(e: KeyboardEvent<SVGCircleElement>) {
    const passos: Record<string, number> = {
      ArrowLeft: rest + 60,
      ArrowDown: rest + 60,
      ArrowRight: rest - 60,
      ArrowUp: rest - 60,
      Home: total,
      End: 0,
    }
    let v = passos[e.key]
    if (v === undefined) return
    e.preventDefault()
    e.stopPropagation()
    v = Math.min(total, Math.max(0, v))
    leva(v)
    onSoltar?.(v)
  }

  const ticks = Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (1 - i / 20)
    const r1 = RAIO + 14
    const r2 = RAIO + (i % 5 ? 20 : 26)
    return (
      <line
        key={i}
        className={i / 20 <= pr && pr > 0 ? "r-arco__tick--feito" : undefined}
        x1={X + r1 * Math.cos(a)}
        y1={Y - r1 * Math.sin(a)}
        x2={X + r2 * Math.cos(a)}
        y2={Y - r2 * Math.sin(a)}
      />
    )
  })

  const astro = (
    <g className="r-arco__astro" style={{ transform: `translate(${sx}px,${sy}px)` }}>
      <circle className="r-arco__halo" r={30} />
      {modo === "longa" ? (
        <path className="r-arco__disco" d="M7 -16A17 17 0 1 0 17 9A14 14 0 0 1 7 -16Z" />
      ) : (
        <circle className="r-arco__disco" r={15} />
      )}
      {ajustavel ? (
        <circle
          className="r-arco__alvo"
          r={30}
          tabIndex={0}
          role="slider"
          aria-label="Posição do sol na sessão"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={total - rest}
          aria-valuetext={"faltam " + tempo(rest)}
          onKeyDown={tecla}
        />
      ) : null}
    </g>
  )

  const rotuloModo = MODOS.find((m) => m.id === modo)?.rotulo

  return (
    <div
      className={cn(
        "r-arco",
        `r-modo-${modo}`,
        emAndamento && "r-arco--vivo",
        ajustavel && "r-arco--ajustavel",
        arrastando && "r-arco--arrastando"
      )}
    >
      <svg
        ref={svg}
        viewBox="0 0 600 330"
        role={ajustavel ? "group" : "img"}
        aria-label={`Progresso da sessão: ${Math.round(pr * 100)}%`}
      >
        <g className="r-arco__ticks">{ticks}</g>
        <path className="r-arco__trilho" d="M30 300A270 270 0 0 1 570 300" />
        {pr > 0 ? <path className="r-arco__feito" d={`M30 300A270 270 0 0 1 ${sx} ${sy}`} /> : null}
        <line className="r-arco__horizonte" x1={0} y1={300} x2={600} y2={300} />
        {ajustavel ? (
          <g
            className="r-arco__pega"
            onPointerDown={pega}
            onPointerMove={arrasta}
            onPointerUp={larga}
            onPointerCancel={larga}
          >
            <path className="r-arco__faixa" d="M30 300A270 270 0 0 1 570 300" />
            {astro}
          </g>
        ) : (
          astro
        )}
      </svg>
      <div className="r-arco__centro">
        <div className="r-arco__tempo" aria-hidden="true">
          {tempo(rest)
            .split("")
            .map((c, i) => (
              <span key={i} className={c === ":" ? "r-arco__dp" : "r-arco__dg"}>
                {c}
              </span>
            ))}
        </div>
        <p className="r-arco__estado">
          <span className="r-ponto" aria-hidden="true" />
          {rotuloModo} · {estado}
        </p>
        <span className="r-oculto" aria-live="polite">
          {Math.ceil(rest / 60)} minutos restantes
        </span>
      </div>
    </div>
  )
}
