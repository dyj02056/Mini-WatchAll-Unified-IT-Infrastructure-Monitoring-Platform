import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    include: ["lib/**/*.test.ts", "components/**/*.test.tsx", "infra/**/*.test.ts"],
    coverage: { include: ["lib/**"], exclude: ["lib/**/*.test.ts"], thresholds: { lines: 80 } },
  },
});
