import * as SplashScreen from "expo-splash-screen"
import { PortalHost } from "@rn-primitives/portal"
import { QueryClientProvider } from "@tanstack/react-query"
import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import { useEffect } from "react"

import PretendardVariable from "@/assets/fonts/PretendardVariable.ttf"
import { queryClient } from "@/shared/api"
import "@/shared/config"
import "../global.css"

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [loaded, error] = useFonts([
    {
      fontFamily: "Pretendard Variable",
      fontDefinitions: [
        {
          path: PretendardVariable,
          weight: "100 900",
        },
      ],
    },
  ])

  useEffect(
    function hideSplashWhenReady() {
      if (loaded || error) void SplashScreen.hideAsync()
    },
    [error, loaded]
  )

  if (!loaded && !error) return null

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
      <PortalHost />
    </QueryClientProvider>
  )
}
