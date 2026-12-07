import bam from "@bam.tech/eslint-plugin"
import js from "@eslint/js"
import nextVitals from "eslint-config-next/core-web-vitals"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

const typeAwareConfigs = tseslint.configs.recommendedTypeChecked.map(
  (config) => ({
    ...config,
    files: config.files ?? ["**/*.{ts,tsx}"],
  })
)

export default defineConfig([
  globalIgnores([
    ".next",
    "out",
    "next-env.d.ts",
    "coverage",
    "playwright-report",
    "test-results",
    ".agents/skills/**",
    ".claude/skills/**",
  ]),
  js.configs.recommended,
  ...nextVitals,
  ...typeAwareConfigs,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { "@bam.tech": bam },
    rules: {
      "@bam.tech/require-named-effect": "error",
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-proptypes": "error",
      "jsx-a11y/aria-unsupported-elements": "error",
      "jsx-a11y/role-has-required-aria-props": "error",
      "jsx-a11y/role-supports-aria-props": "error",
    },
  },
])
