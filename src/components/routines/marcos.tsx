import { cn } from "@/lib/utils"

interface MarcosProps {
  itens: { rotulo: string; valor: string; nota?: string }[]
  compacto?: boolean
}

// Números do dia em serifa grande, separados por filetes verticais; o valor que muda sobe para o lugar.
export function Marcos({ itens, compacto }: MarcosProps) {
  return (
    <dl className={cn("r-marcos", compacto && "r-marcos--compacto")}>
      {itens.map((m) => (
        <div key={m.rotulo} className="r-marco">
          <dt>{m.rotulo}</dt>
          <dd key={m.valor} className="r-marco__valor">
            {m.valor}
          </dd>
          {m.nota ? <dd className="r-marco__nota">{m.nota}</dd> : null}
        </div>
      ))}
    </dl>
  )
}
