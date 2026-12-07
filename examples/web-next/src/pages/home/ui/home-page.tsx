import { env } from "@/shared/config"

import { ConnectionCheck } from "./connection-check"

export function HomePage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">{env.NEXT_PUBLIC_APP_NAME}</h1>
      <p className="text-muted-foreground">이 화면은 시작 확인용입니다.</p>
      <ConnectionCheck />
    </main>
  )
}
