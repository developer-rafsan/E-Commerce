import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = path.resolve(appRoot, "..");
const { loadEnvConfig } = require("@next/env");
loadEnvConfig(repositoryRoot);
const [command, ...args] = process.argv.slice(2);

if (!command || !["dev", "build", "start"].includes(command)) {
  console.error("Usage: node scripts/next-runner.mjs <dev|build|start> [...args]");
  process.exit(1);
}

const env = { ...process.env, SUMU_APP_CONTEXT: "user" };
const nextArgs = [require.resolve("next/dist/bin/next"), command];

if (command === "dev" || command === "start") {
  env.PORT = "4001";
  const filteredArgs = [];

  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--port" || args[index] === "-p") {
      index += 1;
      continue;
    }

    if (args[index].startsWith("--port=")) continue;
    filteredArgs.push(args[index]);
  }

  nextArgs.push(...filteredArgs, "--port", "4001");
} else {
  nextArgs.push(...args);
}

if (process.platform === "win32") {
  env.NEXT_TEST_WASM_DIR ??= path.dirname(require.resolve("@next/swc-wasm-nodejs"));
  if (command !== "start") nextArgs.push("--webpack");
}

const next = spawn(process.execPath, nextArgs, { cwd: appRoot, stdio: "inherit", env });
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
