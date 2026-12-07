import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("첫 화면이 오류 없이 열리고 접근성 검사를 통과한다", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))

  const response = await page.goto("/")

  expect(response?.status()).toBe(200)
  expect(response?.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'"
  )
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  expect(errors).toEqual([])
})

test("검색 로봇이 읽는 파일이 열린다", async ({ request }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200)
  expect((await request.get("/sitemap.xml")).status()).toBe(200)
})
