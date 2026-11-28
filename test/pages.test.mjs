import assert from "node:assert/strict"
import test from "node:test"

for (const [path, expected] of [
  ["/", "Pomodoro"],
  ["/login", "E-mail"],
  ["/register", "Criar conta"],
]) {
  test(`GET ${path} renderiza a página`, async () => {
    const response = await fetch(new URL(path, "http://localhost:3000"), { redirect: "manual" })
    assert.equal(response.status, 200)
    assert.match(response.headers.get("content-type"), /^text\/html/)
    assert.ok((await response.text()).includes(expected))
  })
}
