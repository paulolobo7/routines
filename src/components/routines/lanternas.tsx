import { cn } from "@/lib/utils"

interface LanternaProps {
  acesa?: boolean
  size?: number
}

export function Lanterna({ acesa, size = 18 }: LanternaProps) {
  return (
    <svg
      viewBox="0 0 24 32"
      width={size}
      height={(size * 4) / 3}
      className={cn("r-lanterna", acesa && "r-lanterna--acesa")}
      aria-hidden="true"
    >
      <path className="r-lanterna__fio" d="M12 0v5M12 27v5" />
      <path className="r-lanterna__corpo" d="M7 5h10c4 3 5 7 5 11s-1 8-5 11H7c-4-3-5-7-5-11S3 8 7 5z" />
      <path className="r-lanterna__vareta" d="M3 12h18M3 20h18" />
    </svg>
  )
}

interface LanternasProps {
  feitas?: number
  total?: number
  size?: number
  semTexto?: boolean
}

// Contador do ciclo: cada foco concluído acende uma lanterna; com quatro vem a pausa longa.
export function Lanternas({ feitas = 0, total = 4, size, semTexto }: LanternasProps) {
  return (
    <div className="r-lanternas" role="img" aria-label={`${feitas} de ${total} sessões de foco no ciclo`}>
      <span className="r-lanternas__fila">
        {Array.from({ length: total }, (_, i) => (
          <Lanterna key={i} acesa={i < feitas} size={size} />
        ))}
      </span>
      {semTexto ? null : (
        <span className="r-lanternas__texto">
          {feitas} de {total}
          {feitas >= total ? " · pausa longa" : " no ciclo"}
        </span>
      )}
    </div>
  )
}
