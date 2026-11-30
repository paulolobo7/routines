"use client"

import { useSyncExternalStore } from "react"

const CONSULTA = "(max-width: 767px)"

function assinar(avisar: () => void) {
  const mql = window.matchMedia(CONSULTA)
  mql.addEventListener("change", avisar)
  return () => mql.removeEventListener("change", avisar)
}

// Abaixo de 768px o app usa as telas do celular do design. No servidor vale o desktop.
export function useEhCelular() {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA).matches,
    () => false
  )
}
