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
    ".github/**",
    ".claude/**",
    ".impeccable/**",
    ".cursor/**",
    // Generated or vendored output, not source:
    "public/**",
    "src/generated/**",
    ".open-next/**",
    ".wrangler/**",
    ".next-404-preview/**",
  ]),
  {
    rules: {
      // next.config sets images.unoptimized, so next/image adds nothing over img.
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["scripts/**/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
]);

export default eslintConfig;
