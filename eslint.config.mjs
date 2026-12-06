import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import sonarjs from "eslint-plugin-sonarjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Règles relevées par l'audit Regis du 6 décembre 2026 : tri sans règle explicite,
  // expression régulière ambiguë ou lente. Elles ont besoin des types de TypeScript.
  {
    files: ["scripts/**/*.{ts,js,mjs}", "src/**/*.{ts,tsx}"],
    plugins: { sonarjs },
    languageOptions: {
      parserOptions: {
        // Projet TypeScript réduit au code de l'application et des scripts, pour garder le linter rapide.
        project: "./tsconfig.sonar.json",
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "sonarjs/no-alphabetical-sort": "error",
      "sonarjs/anchor-precedence": "error",
      "sonarjs/slow-regex": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
