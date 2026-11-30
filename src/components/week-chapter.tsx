"use client"

import { Capitulo } from "@/components/routines/capitulo"
import { formatarMinutos } from "@/components/routines/lista-de-tarefas"
import { Marcos } from "@/components/routines/marcos"
import { SerraDaSemana } from "@/components/routines/serra-da-semana"
import type { StatsData } from "@/hooks/useStats"

// Meta diária de foco desenhada na serra (2h, como no design).
const META_DIARIA_MINUTOS = 120

// "seg." → "Seg", "sáb." → "Sáb"
function rotuloDoDia(dia: string) {
  const curto = dia.replace(".", "").slice(0, 3)
  return curto.charAt(0).toUpperCase() + curto.slice(1)
}

// Capítulo 03 da Tela Foco: a serra dos últimos sete dias e os marcos do dia.
// No celular: título curto, serra compacta e marcos em duas colunas (Tela Celular).
export function WeekChapter({ stats, erro = false, celular = false }: { stats: StatsData; erro?: boolean; celular?: boolean }) {
  const dias = stats.last7Days.map((d) => ({ dia: rotuloDoDia(d.day), minutos: d.minutes }))
  const hoje = dias[dias.length - 1]?.minutos ?? 0
  const ativos = dias.filter((d) => d.minutos)
  const media = ativos.length ? Math.round(ativos.reduce((soma, d) => soma + d.minutos, 0) / ativos.length) : 0

  return (
    <section
      id="stats-section"
      className={celular ? "r-tela__miolo" : "r-secao r-secao--coluna scroll-mt-6"}
      aria-labelledby="stats-title"
    >
      <Capitulo
        numero="03"
        rotulo="Semana"
        titulo={celular ? "Sua serra" : "Sua serra dos últimos sete dias"}
        id="stats-title"
      />
      {erro && <p role="alert">Não foi possível carregar o resumo da semana.</p>}
      <SerraDaSemana dias={dias} meta={META_DIARIA_MINUTOS} compacto={celular} />
      <Marcos
        compacto={celular}
        itens={[
          { rotulo: "Foco hoje", valor: formatarMinutos(hoje), nota: "registrado hoje" },
          { rotulo: "Sessões", valor: String(stats.focusSessionsToday), nota: "concluídas hoje" },
          { rotulo: "Sequência", valor: `${stats.streak} ${stats.streak === 1 ? "dia" : "dias"}`, nota: "com foco" },
          { rotulo: "Média diária", valor: formatarMinutos(media), nota: "por dia ativo" },
        ]}
      />
    </section>
  )
}
