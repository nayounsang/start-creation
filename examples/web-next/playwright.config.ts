import { defineConfig } from "@playwright/test"

// 빌드한 결과물을 확인한다. 켜 둔 개발 서버를 다시 쓰지 않도록 포트를 나눈다.
const url = "http://127.0.0.1:3100"

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: url,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm start --port 3100",
    url,
    reuseExistingServer: false,
  },
})
