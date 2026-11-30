import assert from "node:assert/strict"
import test from "node:test"
import { accountPage, apiOrigin, userId, webOrigin } from "./account.mjs"

test("retomar uma importação remove todos os lotes confirmados do visitante", async t => {
  const page = await accountPage(t)
  await page.addInitScript(userId => {
    if (localStorage.getItem("routines:tasks")) return
    const tasks = Array.from({ length: 502 }, (_, i) => ({ id: String(i), title: "Tarefa " + i,
      completed: false, pomodorosNeeded: 1, pomodorosCompleted: 0, timeSpentMinutes: 0,
      createdAt: "2026-11-20T12:00:00.000Z" }))
    localStorage.setItem("routines:tasks", JSON.stringify(tasks))
    // A versão anterior gravou o recibo mas deixou a tarefa 0 no navegador.
    localStorage.setItem("routines:guest-import:" + userId, JSON.stringify({ imported: ["0"], deferred: "" }))
  }, userId)
  const batches = []
  await page.route(apiOrigin + "/tasks/sync", route => {
    const { tasks } = route.request().postDataJSON()
    batches.push(tasks.map(task => task.clientId))
    if (batches.length === 2) return route.fulfill({ status: 503, json: {} })
    return route.fulfill({ json: { data: { created: tasks.length, skipped: 0,
      tasks: tasks.map(task => ({ ...task, id: "remote-" + task.clientId })) } } })
  })
  await page.goto(webOrigin)
  const submit = page.getByRole("button", { name: "Importar", exact: true })
  await submit.click()
  await page.getByRole("alert").filter({ hasText: "A importação parou" }).waitFor()
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("routines:tasks")).map(t => t.id)), ["501"])
  await page.reload()
  await submit.click()
  await page.waitForFunction(() => localStorage.getItem("routines:tasks") === "[]")
  assert.deepEqual(batches.map(batch => batch.length), [500, 1, 1])
  assert.deepEqual(batches[2], batches[1])
})
