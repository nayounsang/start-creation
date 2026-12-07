import type { MetadataRoute } from "next"

import { env } from "@/shared/config"

// 공개 페이지를 추가할 때 여기에도 주소를 넣는다.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", env.NEXT_PUBLIC_SITE_URL).href }]
}
