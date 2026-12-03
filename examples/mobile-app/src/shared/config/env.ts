import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const env = createEnv({
  clientPrefix: "EXPO_PUBLIC_",
  client: {
    EXPO_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
    EXPO_PUBLIC_API_URL: z.string().url().optional(),
  },
  runtimeEnv: process.env,
})
