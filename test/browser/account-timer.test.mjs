import test from "node:test"
import { accountPage, webOrigin } from "./account.mjs"

test("o timer usa as durações da conta após recarregar e ao trocar de modo", async t => {
  const page = await accountPage(t)
  await page.goto(webOrigin)
  await page.reload()
  await page.getByText("40 minutos restantes", { exact: true }).waitFor()
  await page.getByRole("button", { name: /Pausa curta.*7 min/ }).click()
  await page.getByText("7 minutos restantes", { exact: true }).waitFor()
  await page.getByRole("button", { name: /Pausa longa.*20 min/ }).click()
  await page.getByText("20 minutos restantes", { exact: true }).waitFor()
})
