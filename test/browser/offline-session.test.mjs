import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import test from "node:test"
import { accountPage, apiOrigin, userId, webOrigin } from "./account.mjs"

test("o reenvio mantém UUID e instante original e omite a data de ciclos legados", async t => {
  const page = await accountPage(t)
  const current = { id: randomUUID(), type: "focus", durationMinutes: 25, completedAt: "2026-11-20T02:55:00.000Z" }
  const legacy = { cycleId: randomUUID(), minutes: 15 }
  await page.addInitScript(({ current, legacy, userId }) => {
    localStorage.setItem("routines:pending-sessions:" + userId, JSON.stringify([current]))
    localStorage.setItem("routines:pending-focus:" + userId, JSON.stringify([legacy]))
  }, { current, legacy, userId })
  const sent = []
  await page.route(apiOrigin + "/sessions", route => {
    sent.push(route.request().postDataJSON())
    return route.fulfill({ status: sent.length === 1 ? 503 : 201, json: { data: {} } })
  })
  await page.goto(webOrigin)
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await page.waitForFunction(id => localStorage.getItem("routines:pending-sessions:" + id) === "[]", userId)
  assert.deepEqual(sent.map(s => s.clientSessionId), [current.id, current.id, legacy.cycleId])
  assert.equal(sent[0].completedAt, current.completedAt)
  assert.deepEqual(sent[0], sent[1])
  assert.equal(Object.hasOwn(sent[2], "completedAt"), false)
})
