import { BrowserRouter, Route, Routes } from "react-router"
import { toast } from "sonner"

import { env } from "@/shared/config"
import { Button } from "@/shared/ui/button"

function StarterScreen() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">{env.VITE_APP_NAME}</h1>
      <p className="text-muted-foreground">이 화면은 시작 확인용입니다.</p>
      <Button
        className="w-fit"
        onClick={() => toast.success("기본 UI가 연결됐어요.")}
      >
        연결 확인
      </Button>
    </main>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StarterScreen />} />
      </Routes>
    </BrowserRouter>
  )
}
