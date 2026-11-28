"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { Botao } from "@/components/routines/botao"

// Entardecer (escuro) mostra o sol para ir à Alvorada; Alvorada mostra a lua.
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return <span className="inline-block size-11" aria-hidden="true" />

  const isEntardecer = resolvedTheme === "dark"
  const Icone = isEntardecer ? Sun : Moon

  return (
    <Botao
      variante="icone"
      rotulo="Alternar tema"
      icone={<Icone className="r-icone size-[18px]" strokeWidth={1.5} aria-hidden="true" />}
      onClick={() => setTheme(isEntardecer ? "light" : "dark")}
    />
  )
}
