import { defineConfig } from "@playwright/test"

// 켜 둔 개발 서버(5173)는 다른 프로젝트의 것일 수 있어, 검사는 자기 서버를 따로 띄운다.
const url = "http://127.0.0.1:5273"

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: url,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm dev --port 5273 --strictPort",
    url,
    reuseExistingServer: false,
  },
})
