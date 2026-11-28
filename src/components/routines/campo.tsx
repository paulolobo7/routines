"use client"

import { useId } from "react"
import { cn } from "@/lib/utils"
import { Botao } from "@/components/routines/botao"

interface CampoProps {
  rotulo: string
  // passos: contador com menos e mais, para durações e pomodoros.
  tipo?: "text" | "email" | "password" | "passos"
  valor: string | number
  onMudar: (valor: string | number) => void
  placeholder?: string
  ajuda?: string
  // O erro diz como corrigir.
  erro?: string
  unidade?: string
  min?: number
  max?: number
  autoComplete?: string
  name?: string
}

// Campo de uma linha sublinhada, ou contador com botões de menos e mais.
export function Campo({
  rotulo,
  tipo = "text",
  valor,
  onMudar,
  placeholder,
  ajuda,
  erro,
  unidade,
  min = 1,
  max = 60,
  autoComplete,
  name,
}: CampoProps) {
  const id = "campo" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const passos = tipo === "passos"
  const numero = Number(valor) || 0

  const input = (
    <input
      id={id}
      name={name}
      className="r-campo__input"
      type={passos ? "number" : tipo}
      inputMode={passos ? "numeric" : undefined}
      value={valor}
      placeholder={placeholder}
      autoComplete={autoComplete}
      min={passos ? min : undefined}
      max={passos ? max : undefined}
      aria-invalid={Boolean(erro)}
      aria-describedby={erro || ajuda ? id + "a" : undefined}
      onChange={(e) => onMudar(passos ? Number(e.target.value) : e.target.value)}
    />
  )

  return (
    <div className={cn("r-campo", passos && "r-campo--passos", erro && "r-campo--erro")}>
      <label htmlFor={id}>{rotulo}</label>
      {passos ? (
        <div className="r-passos">
          <Botao
            variante="icone"
            icone="menos"
            rotulo={"Diminuir " + rotulo}
            onClick={() => onMudar(Math.max(min, numero - 1))}
          />
          {input}
          {unidade ? <span>{unidade}</span> : null}
          <Botao
            variante="icone"
            icone="mais"
            rotulo={"Aumentar " + rotulo}
            onClick={() => onMudar(Math.min(max, numero + 1))}
          />
        </div>
      ) : (
        input
      )}
      {erro || ajuda ? (
        <p id={id + "a"} className="r-campo__ajuda">
          {erro || ajuda}
        </p>
      ) : null}
    </div>
  )
}
