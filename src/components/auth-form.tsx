"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Botao, botaoClasses } from "@/components/routines/botao"
import { Campo } from "@/components/routines/campo"
import { Capitulo } from "@/components/routines/capitulo"
import { Cenario } from "@/components/routines/cenario"
import { Marca } from "@/components/routines/marca"
import { signIn, signUp, useSession } from "@/lib/auth-client"

interface AuthFormProps {
  mode: "login" | "register"
}

const TEXTO = {
  login: {
    rotulo: "Sua conta",
    titulo: "Bem-vindo de volta",
    frase: "Entre para sincronizar tarefas e estatísticas.",
    enviar: "Entrar",
    alternativa: "Criar conta",
    alternativaHref: "/register",
  },
  register: {
    rotulo: "Nova conta",
    titulo: "Comece sua trilha",
    frase: "Cadastre-se para guardar suas tarefas e sessões de foco.",
    enviar: "Criar conta",
    alternativa: "Já tenho conta",
    alternativaHref: "/login",
  },
} as const

const EMAIL_COMPLETO = /^[^@ ]+@[^@ ]+[.][^@ ]+$/

// Tela Entrar do design: entrar e criar conta direto sobre a paisagem noturna, sem cartão.
export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const texto = TEXTO[mode]
  const criar = mode === "register"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // A validação aparece ao enviar, e os erros dizem como corrigir.
  const erroNome = enviado && criar && !name.trim() ? "Informe seu nome." : undefined
  const erroEmail = enviado && !EMAIL_COMPLETO.test(email) ? "Informe um e-mail completo." : undefined
  const erroSenha = enviado && password.length < 8 ? "Use pelo menos 8 caracteres." : undefined

  useEffect(() => {
    if (session) router.replace("/")
  }, [router, session])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEnviado(true)
    setError(null)
    const valido = (!criar || name.trim().length > 0) && EMAIL_COMPLETO.test(email) && password.length >= 8
    if (!valido) return

    setIsLoading(true)
    try {
      const result = criar
        ? await signUp.email({ name: name.trim(), email, password })
        : await signIn.email({ email, password })

      if (result.error) {
        // Mensagem genérica no login para não revelar se o e-mail existe.
        setError(criar ? (result.error.message ?? "Não foi possível criar a conta.") : "E-mail ou senha inválidos.")
        return
      }

      router.replace("/")
      router.refresh()
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  if (session) return null

  return (
    <main>
      <Cenario modo="longa" veu="esquerda" paralaxe className="r-entrar">
        <div className="r-entrar__coluna">
          <Link href="/" aria-label="Voltar ao Routines">
            <Marca size={40} />
          </Link>
          <Capitulo rotulo={texto.rotulo} titulo={texto.titulo} grande nivel="h1">
            {texto.frase}
          </Capitulo>
          <form className="r-entrar__form" onSubmit={handleSubmit} noValidate>
            {criar ? (
              <Campo rotulo="Nome" name="name" autoComplete="name" valor={name} erro={erroNome} onMudar={(v) => setName(String(v))} />
            ) : null}
            <Campo
              rotulo="E-mail"
              tipo="email"
              name="email"
              autoComplete="email"
              valor={email}
              erro={erroEmail}
              onMudar={(v) => setEmail(String(v))}
            />
            <Campo
              rotulo="Senha"
              tipo="password"
              name="password"
              autoComplete={criar ? "new-password" : "current-password"}
              valor={password}
              erro={erroSenha}
              ajuda={criar ? "Pelo menos 8 caracteres." : undefined}
              onMudar={(v) => setPassword(String(v))}
            />
            <Botao type="submit" seta tamanho="grande" disabled={isLoading} aria-busy={isLoading}>
              {texto.enviar}
            </Botao>
            {error ? (
              <p role="alert" className="r-entrar__erro">
                {error}
              </p>
            ) : null}
            <Link href={texto.alternativaHref} className={botaoClasses("travessao")}>
              <span className="r-botao__traco" aria-hidden="true" />
              <span>{texto.alternativa}</span>
            </Link>
          </form>
        </div>
      </Cenario>
    </main>
  )
}
