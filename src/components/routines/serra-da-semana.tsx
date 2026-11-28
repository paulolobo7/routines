"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { formatarMinutos as fmt } from "@/components/routines/lista-de-tarefas"

const DIAS_LONGOS: Record<string, string> = {
  Dom: "Domingo",
  Seg: "Segunda",
  Ter: "Terça",
  Qua: "Quarta",
  Qui: "Quinta",
  Sex: "Sexta",
  Sáb: "Sábado",
}

interface SerraDaSemanaProps {
  // O último dia é hoje.
  dias: { dia: string; minutos: number }[]
  meta?: number
  legenda?: string
  compacto?: boolean
}

// Os últimos sete dias como uma serra: um pico por dia, com a altura igual aos minutos de foco.
export function SerraDaSemana({ dias: d, meta, legenda, compacto }: SerraDaSemanaProps) {
  const max = Math.max(...d.map((x) => x.minutos), meta || 0, 60)
  const W = compacto ? 360 : 840
  const H = 280
  const base = 232
  const topo = 40
  const passo = W / (Math.max(1, d.length) + 0.6)
  const alt = (m: number) => (m ? Math.max(14, (m / max) * (base - topo)) : 0)

  // O toque fixa um dia; o ponteiro e o foco mostram outro enquanto estão sobre ele.
  const [fixado, setFixado] = useState<number | null>(null)
  const [sobre, setSobre] = useState<number | null>(null)
  const fixo = fixado == null || fixado >= d.length ? d.length - 1 : fixado
  const visto = sobre == null || sobre >= d.length ? fixo : sobre
  const dia = d[visto]

  function frase(x: { minutos: number }, hoje: boolean) {
    const f = x.minutos ? fmt(x.minutos) + " de foco" : "sem foco registrado"
    if (!meta) return f
    if (x.minutos >= meta) return f + ", meta alcançada"
    return f + (hoje ? ", faltam " : ", faltaram ") + fmt(meta - x.minutos) + " para a meta"
  }

  return (
    <figure className="r-serra">
      {dia ? (
        <p className="r-serra__leitura" aria-live="polite">
          <strong>{visto === d.length - 1 ? "Hoje" : DIAS_LONGOS[dia.dia] || dia.dia}</strong>
          <span>{frase(dia, visto === d.length - 1)}</span>
        </p>
      ) : null}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Minutos de foco nos últimos dias">
        {meta ? (
          <g>
            <line className="r-serra__meta" x1={0} x2={W} y1={base - alt(meta)} y2={base - alt(meta)} />
            <text className="r-serra__metatexto" x={0} y={base - alt(meta) - 8}>
              meta {fmt(meta)}
            </text>
          </g>
        ) : null}
        {d.map((x, i) => {
          const cxp = passo * (i + 0.8)
          const a = alt(x.minutos)
          const hoje = i === d.length - 1
          const w = passo * 0.78
          const y = base - a
          return (
            <g
              key={x.dia + i}
              className={cn("r-serra__dia", hoje && "r-serra__dia--hoje", i === visto && "r-serra__dia--visto")}
              role="button"
              tabIndex={0}
              aria-pressed={i === fixo}
              aria-label={`${hoje ? "Hoje" : x.dia}: ${x.minutos} minutos de foco`}
              onClick={() => setFixado(i)}
              onPointerEnter={() => setSobre(i)}
              onPointerLeave={() => setSobre(null)}
              onFocus={() => setSobre(i)}
              onBlur={() => setSobre(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  e.stopPropagation()
                  setFixado(i)
                }
              }}
            >
              <rect className="r-serra__alvo" x={cxp - passo / 2} y={0} width={passo} height={H} />
              {a ? (
                <g
                  key={"m" + x.minutos}
                  className="r-serra__monte"
                  style={{ transformOrigin: `0px ${base}px`, animationDelay: i * 0.06 + "s" }}
                >
                  <path
                    className="r-serra__pico"
                    d={`M${cxp - w} ${base}C${cxp - w * 0.5} ${base - a * 0.2} ${cxp - w * 0.22} ${y + a * 0.14} ${cxp} ${y}C${cxp + w * 0.2} ${y + a * 0.2} ${cxp + w * 0.52} ${base - a * 0.18} ${cxp + w} ${base}Z`}
                  />
                  {hoje ? <circle className="r-serra__sol" cx={cxp} cy={y - 14} r={7} /> : null}
                </g>
              ) : (
                <rect className="r-serra__zero" x={cxp - 12} y={base - 2} width={24} height={2} />
              )}
              <text className="r-serra__valor" x={cxp} y={base + 22} textAnchor="middle">
                {x.minutos ? fmt(x.minutos) : "—"}
              </text>
              <text className="r-serra__rotulo" x={cxp} y={base + 41} textAnchor="middle">
                {hoje ? "Hoje" : x.dia}
              </text>
            </g>
          )
        })}
        <line className="r-serra__base" x1={0} x2={W} y1={base} y2={base} />
      </svg>
      {legenda ? <figcaption>{legenda}</figcaption> : null}
    </figure>
  )
}
