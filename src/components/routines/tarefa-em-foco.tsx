import { cn } from "@/lib/utils"

interface TarefaEmFocoProps {
  titulo?: string
  feitos?: number
  planejados?: number
}

// A tarefa vinculada à próxima sessão de foco, entre dois filetes.
export function TarefaEmFoco({ titulo, feitos = 0, planejados = 1 }: TarefaEmFocoProps) {
  return (
    <div className="r-emfoco">
      <span className="r-emfoco__rotulo">Tarefa em foco</span>
      <span className={cn("r-emfoco__titulo", !titulo && "r-emfoco__titulo--vazio")}>
        {titulo || "Escolha uma tarefa para a próxima sessão"}
      </span>
      {titulo ? (
        <span className="r-emfoco__meta">
          {feitos} de {planejados} pomodoros
        </span>
      ) : null}
    </div>
  )
}
