import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Keeps the layers described in .claude/skills/solid-principles.
    files: ["src/components/**", "src/hooks/**", "src/data/**", "src/lib/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/server/*"],
              allowTypeImports: true,
              message: "Load data in src/app and pass it down as props.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "build/**", "next-env.d.ts", "Pre-requisites/**"]),
]);
