import { forwardRef, type ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"
import { Icone, type NomeIcone } from "@/components/routines/icone"

export type BotaoVariante = "papel" | "contorno" | "travessao" | "icone" | "perigo"

// Classes do botão reto do design, para usar também em <Link>.
export function botaoClasses(variante: BotaoVariante = "papel", tamanho?: "grande", className?: string) {
  return cn("r-botao", `r-botao--${variante}`, tamanho && `r-botao--${tamanho}`, className)
}

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: BotaoVariante
  tamanho?: "grande"
  icone?: NomeIcone
  // Triângulo à direita; só no botão papel.
  seta?: boolean
  // Obrigatório no botão só de ícone: vira o aria-label.
  rotulo?: string
}

export const Botao = forwardRef<HTMLButtonElement, BotaoProps>(function Botao(
  { variante = "papel", tamanho, icone, seta, rotulo, className, children, type = "button", ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      {...rest}
      aria-label={rotulo ?? rest["aria-label"]}
      className={botaoClasses(variante, tamanho, className)}
    >
      {variante === "travessao" ? <span className="r-botao__traco" aria-hidden="true" /> : null}
      {icone ? <Icone nome={icone} /> : null}
      {children ? <span>{children}</span> : null}
      {seta ? <Icone nome="play" size={11} className="r-botao__seta" /> : null}
    </button>
  )
})
