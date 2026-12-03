import bam from "@bam.tech/eslint-plugin"
import js from "@eslint/js"
import query from "@tanstack/eslint-plugin-query"
import jsxA11y from "eslint-plugin-jsx-a11y"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

const typeAwareConfigs = tseslint.configs.recommendedTypeChecked.map((config) => ({
  ...config,
  files: config.files ?? ["**/*.{ts,tsx}"],
}))

export default defineConfig([
  globalIgnores([".expo", "dist", "coverage", ".agents/skills/**", ".claude/skills/**"]),
  js.configs.recommended,
  ...typeAwareConfigs,
  reactHooks.configs.flat.recommended,
  query.configs["flat/recommended"],
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { "@bam.tech": bam, "jsx-a11y": jsxA11y },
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
