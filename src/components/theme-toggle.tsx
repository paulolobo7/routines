"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Botao } from "@/components/routines/botao"

// Entardecer (escuro) mostra o sol; Alvorada mostra a lua, como no Cabeçalho do design.
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return <span className={className} style={{ width: 44, height: 44 }} aria-hidden="true" />

  const isEntardecer = resolvedTheme !== "light"

  return (
    <Botao
      variante="icone"
      className={className}
      icone={isEntardecer ? "sol" : "lua"}
      rotulo="Alternar tema"
      onClick={() => setTheme(isEntardecer ? "light" : "dark")}
    />
  )
}
