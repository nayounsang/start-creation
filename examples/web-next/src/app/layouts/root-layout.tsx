import type { Metadata } from "next"
import localFont from "next/font/local"
import type { ReactNode } from "react"
import { Toaster } from "sonner"

import { env } from "@/shared/config"
import "../styles/globals.css"

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "100 900",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: env.NEXT_PUBLIC_APP_NAME,
    template: `%s | ${env.NEXT_PUBLIC_APP_NAME}`,
  },
  description: "이 화면은 시작 확인용입니다.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: env.NEXT_PUBLIC_APP_NAME,
  },
}

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
