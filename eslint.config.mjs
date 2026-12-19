import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([...nextVitals,...nextTs,globalIgnores([".next/**",".next-audit/**",".next-split-check/**","admin-panel/.next/**","admin-panel/playwright-report/**","admin-panel/test-results/**","admin-panel/next-env.d.ts","admin-panel/*.tsbuildinfo","playwright-report/**","test-results/**","out/**","build/**","next-env.d.ts"])]);
