import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type BotaoVariante = "papel" | "contorno" | "travessao" | "icone" | "perigo"

// Classes do botão reto do design, para usar também em <Link>.
export function botaoClasses(variante: BotaoVariante = "papel", tamanho?: "grande", className?: string) {
  return cn("r-botao", `r-botao--${variante}`, tamanho && `r-botao--${tamanho}`, className)
}

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: BotaoVariante
  tamanho?: "grande"
  icone?: ReactNode
  // Obrigatório no botão só de ícone: vira o aria-label.
  rotulo?: string
}

export const Botao = forwardRef<HTMLButtonElement, BotaoProps>(function Botao(
  { variante = "papel", tamanho, icone, rotulo, className, children, type = "button", ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={rotulo ?? rest["aria-label"]}
      className={botaoClasses(variante, tamanho, className)}
      {...rest}
    >
      {variante === "travessao" ? <span className="r-botao__traco" aria-hidden="true" /> : null}
      {icone}
      {children ? <span>{children}</span> : null}
    </button>
  )
})
