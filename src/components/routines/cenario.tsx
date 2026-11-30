"use client"

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { CenaSVG, type Modo } from "@/components/routines/cena-svg"

export type { Modo }

interface CenarioProps {
  modo?: Modo
  // Véu atrás do texto aplicado sobre a cena.
  veu?: "esquerda" | "topo" | "centro"
  // false quando o Arco do sol está sobre a cena: um sol por tela.
  astro?: boolean
  grao?: boolean
  // preserveAspectRatio do SVG (padrão xMidYMax slice).
  ajuste?: string
  vivo?: boolean
  paralaxe?: boolean
  // 0 a 1: adensa o céu conforme a sessão avança (use até 0,6).
  progresso?: number
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

function semMovimento() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

// Paisagem ilustrada e viva que dá o clima de cada modo; o pai define a altura.
export function Cenario({
  modo = "foco",
  veu,
  astro,
  grao,
  ajuste,
  vivo: vivoProp,
  paralaxe,
  progresso,
  className,
  style,
  children,
}: CenarioProps) {
  const uid = "rc" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const ref = useRef<HTMLDivElement>(null)
  const vivo = vivoProp !== false && grao !== false

  // Ao trocar de modo, a cena anterior fica por baixo enquanto a nova entra.
  const [troca, setTroca] = useState<{ atual: Modo; anterior: Modo | null }>({ atual: modo, anterior: null })
  if (troca.atual !== modo) setTroca({ atual: modo, anterior: troca.atual })
  useEffect(() => {
    if (!troca.anterior) return
    const id = setTimeout(() => setTroca({ atual: troca.atual, anterior: null }), 950)
    return () => clearTimeout(id)
  }, [troca.atual, troca.anterior])

  // Fora da tela, as animações param.
  const [fora, setFora] = useState(false)
  useEffect(() => {
    if (!vivo || !window.IntersectionObserver || !ref.current) return
    const observer = new IntersectionObserver((entradas) => setFora(!entradas[entradas.length - 1].isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [vivo])

  function olhar(evento: PointerEvent<HTMLDivElement>) {
    if (!paralaxe || semMovimento() || evento.pointerType === "touch" || !ref.current) return
    const caixa = ref.current.getBoundingClientRect()
    ref.current.style.setProperty("--px", (((evento.clientX - caixa.left) / caixa.width) * 2 - 1).toFixed(3))
    ref.current.style.setProperty("--py", (((evento.clientY - caixa.top) / caixa.height) * 2 - 1).toFixed(3))
  }

  function soltar() {
    ref.current?.style.removeProperty("--px")
    ref.current?.style.removeProperty("--py")
  }

  const cenas = troca.anterior ? [troca.anterior, troca.atual] : [troca.atual]

  return (
    <div
      ref={ref}
      className={cn(
        "r-cena",
        `r-modo-${modo}`,
        vivo && "r-vivo",
        paralaxe && "r-cena--paralaxe",
        fora && "r-cena--parada",
        className
      )}
      style={style}
      onPointerMove={olhar}
      onPointerLeave={soltar}
    >
      {cenas.map((m) => (
        <CenaSVG
          key={m}
          modo={m}
          uid={uid + m}
          astro={astro}
          grao={false}
          ajuste={ajuste}
          className={cn(`r-modo-${m}`, troca.anterior && m === troca.atual && "r-cena__svg--entra")}
        />
      ))}
      {progresso != null ? (
        <div
          className="r-cena__tarde"
          style={{ opacity: Math.min(1, Math.max(0, progresso)) }}
          aria-hidden="true"
        />
      ) : null}
      {grao === false ? null : <div className="r-cena__grao" aria-hidden="true" />}
      {veu ? <div className={`r-cena__veu r-cena__veu--${veu}`} aria-hidden="true" /> : null}
      {children ? <div className="r-cena__conteudo">{children}</div> : null}
    </div>
  )
}
