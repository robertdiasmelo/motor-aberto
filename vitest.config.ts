import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const schemaPath = fileURLToPath(new URL("./packages/schema/src/index.ts", import.meta.url));
const contentPath = fileURLToPath(new URL("./packages/content/src/index.ts", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@motor-aberto/schema": schemaPath,
      "@motor-aberto/content": contentPath,
    },
  },
  test: {
    include: ["packages/**/*.test.ts", "apps/web/src/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["packages/*/src/**/*.ts", "apps/web/src/**/*.ts"],
      exclude: ["**/*.test.ts", "**/*.d.ts"],
      thresholds: {
        statements: 60,
        branches: 45,
        functions: 60,
        lines: 60,
      },
    },
  },
});
