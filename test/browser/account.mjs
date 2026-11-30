import { chromium } from "playwright"

export const webOrigin = process.env.TEST_WEB_ORIGIN ?? "http://localhost:3000"
export const apiOrigin = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333"
export const userId = "account-test"

export async function accountPage(t) {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.route(apiOrigin + "/api/auth/get-session*", route => route.fulfill({
    json: {
      user: { id: userId, name: "Teste", email: "teste@example.org" },
      session: { id: "session-test", userId, expiresAt: "2099-01-01T00:00:00Z" },
    },
  }))
  await page.route(apiOrigin + "/tasks", route => route.fulfill({ json: { data: [] } }))
  await page.route(apiOrigin + "/settings", route => route.fulfill({
    json: { data: { focusDuration: 40, shortBreakDuration: 7, longBreakDuration: 20, timezone: "UTC" } },
  }))
  await page.route(apiOrigin + "/sessions/stats", route => route.fulfill({
    json: { data: { focusTimeToday: "0m", sessionsToday: 0, focusSessionsToday: 0,
      streak: 0, averagePerDay: "0m", last7Days: [] } },
  }))
  return page
}
