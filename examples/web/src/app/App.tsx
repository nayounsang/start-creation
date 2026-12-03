import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { AppRouter } from "@/app/router"
import { Toaster } from "sonner"

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <Toaster />
    </QueryClientProvider>
  )
}
