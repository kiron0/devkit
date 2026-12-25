import path from "node:path"
import { defineConfig } from "vitest/config"

const alias = {
  "@": path.resolve(import.meta.dirname, "src"),
}

export default defineConfig({
  resolve: {
    alias,
  },
  test: {
    pool: "vmThreads",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    testTimeout: 15000,
    projects: [
      {
        extends: true,
        test: {
          name: "jsdom",
          environment: "jsdom",
          include: ["**/*.test.ts", "**/*.test.tsx"],
          exclude: ["node_modules/**", "tests/app/api/**", "tests/image/**"],
        },
      },
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["tests/app/api/**/*.test.ts", "tests/image/**/*.test.ts"],
        },
      },
    ],
  },
})
