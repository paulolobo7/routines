"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Botao, botaoClasses } from "@/components/routines/botao"
import { signOut, useSession } from "@/lib/auth-client"

// Login é opcional: sem sessão mostra "Entrar"; com sessão mostra "Sair".
export function AuthButton() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  if (isPending) return null

  if (!session) {
    return (
      <Link href="/login" className={botaoClasses("contorno")}>
        Entrar
      </Link>
    )
  }

  return (
    <Botao
      variante="contorno"
      onClick={async () => {
        await signOut()
        router.refresh()
      }}
      aria-label={`Sair da conta ${session.user.email}`}
    >
      Sair
    </Botao>
  )
}
