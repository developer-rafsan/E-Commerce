import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const [command, ...args] = process.argv.slice(2);

if (!command || !["dev", "build", "start"].includes(command)) {
  console.error("Usage: node scripts/next-runner.mjs <dev|build|start> [...args]");
  process.exit(1);
}

const env = { ...process.env };
const nextArgs = [require.resolve("next/dist/bin/next"), command];

if (process.platform === "win32") {
  env.NEXT_TEST_WASM_DIR ??= path.dirname(require.resolve("@next/swc-wasm-nodejs"));
  if (command !== "start") nextArgs.push("--webpack");
}

nextArgs.push(...args);

const next = spawn(process.execPath, nextArgs, { stdio: "inherit", env });
next.on("error", (error) => {
  console.error("Could not start Next.js:", error.message);
  process.exitCode = 1;
});
next.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exitCode = code ?? 1;
});
