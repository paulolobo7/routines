"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Botao, botaoClasses } from "@/components/routines/botao"
import { Icone } from "@/components/routines/icone"
import { signOut, useSession } from "@/lib/auth-client"

interface AuthButtonProps {
  // No topo do celular o design mostra só o ícone de pessoa.
  compacto?: boolean
  className?: string
}

// Login é opcional: sem sessão mostra "Entrar"; com sessão mostra "Sair".
export function AuthButton({ compacto = false, className }: AuthButtonProps) {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  if (isPending) return null

  if (!session) {
    return compacto ? (
      <Link href="/login" aria-label="Entrar" className={botaoClasses("icone", undefined, className)}>
        <Icone nome="pessoa" />
      </Link>
    ) : (
      <Link href="/login" className={botaoClasses("contorno", undefined, className)}>
        Entrar
      </Link>
    )
  }

  const sair = async () => {
    await signOut()
    router.refresh()
  }

  return compacto ? (
    <Botao
      variante="icone"
      icone="pessoa"
      className={className}
      rotulo={`Sair da conta ${session.user.email}`}
      onClick={sair}
    />
  ) : (
    <Botao variante="contorno" className={className} aria-label={`Sair da conta ${session.user.email}`} onClick={sair}>
      Sair
    </Botao>
  )
}
