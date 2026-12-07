import type { NextConfig } from "next"

const isDev = process.env.NODE_ENV === "development"
// Supabase를 연결하면 그 주소만 추가로 허용한다.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabase = supabaseUrl ? ` ${supabaseUrl}` : ""

// 페이지를 미리 만들어 두기 위해 nonce 대신 인라인 스크립트를 허용한다.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${supabase}`,
  "font-src 'self'",
  `connect-src 'self'${supabase}${supabase.replace(" http", " ws")}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  headers() {
    return Promise.resolve([
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ])
  },
}

export default nextConfig
