import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Kit build output (rebuild with `npm run kit:build`): generated JS, never lint it.
    "packages/pointery/dist/**",
    // vinext build output (rebuild with `npm run build:vinext`): generated bundles, never lint them.
    ".cloudflare/**",
    ".vinext/**",
    "dist/**",
  ]),
]);

export default eslintConfig;
