"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { AuthLayout } from "@/components/auth-layout"
import { Campo } from "@/components/routines/campo"
import { Botao, botaoClasses } from "@/components/routines/botao"
import { authClient } from "@/lib/auth-client"

export function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError("")
    if (reset && (password.length < 8 || password.length > 128)) {
      setError("Use entre 8 e 128 caracteres na nova senha.")
      return
    }
    if (reset && password !== confirmation) {
      setError("As senhas precisam ser iguais.")
      return
    }
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token")
    if (reset && !token) {
      setError("Link inválido. Solicite um novo link.")
      return
    }

    setBusy(true)
    try {
      const result = reset
        ? await authClient.resetPassword({ token: token!, newPassword: password })
        : await authClient.requestPasswordReset({ email: email.trim() })
      if (result.error) {
        setError(result.error.code === "INVALID_TOKEN"
          ? "O link expirou ou já foi usado. Solicite um novo link."
          : result.error.status === 429
            ? "Muitas tentativas. Aguarde um minuto e tente novamente."
            : "Não foi possível concluir a solicitação. Tente novamente mais tarde.")
        return
      }
      if (reset) {
        window.history.replaceState(window.history.state, "", window.location.pathname)
        setPassword("")
        setConfirmation("")
      }
      setDone(true)
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout rotulo="Sua conta" titulo={reset ? "Redefinir senha" : "Recuperar senha"}
      descricao={reset ? "Escolha uma nova senha para sua conta." : "Informe o e-mail usado no cadastro."}>
      {done ? (
        <p role="status">{reset ? "Senha alterada. Entre com a nova senha."
          : "Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha."}</p>
      ) : (
        <form className="r-entrar__form" onSubmit={submit}>
          {reset ? (
            <>
              <Campo rotulo="Nova senha" tipo="password" autoComplete="new-password" valor={password}
                ajuda="Entre 8 e 128 caracteres." onMudar={v => setPassword(String(v))} />
              <Campo rotulo="Confirmar nova senha" tipo="password" autoComplete="new-password"
                valor={confirmation} onMudar={v => setConfirmation(String(v))} />
            </>
          ) : (
            <Campo rotulo="E-mail" tipo="email" autoComplete="email" valor={email}
              onMudar={v => setEmail(String(v))} />
          )}
          <Botao type="submit" seta tamanho="grande" disabled={busy || (!reset && !email.trim())} aria-busy={busy}>
            {reset ? "Salvar nova senha" : "Enviar link"}
          </Botao>
          {error && <p className="r-entrar__erro" role="alert">{error}</p>}
          {reset && <Link href="/recuperar-senha" className={botaoClasses("travessao")}>Solicitar novo link</Link>}
        </form>
      )}
      <Link href="/login" className={botaoClasses("travessao")}>Voltar para entrar</Link>
    </AuthLayout>
  )
}
