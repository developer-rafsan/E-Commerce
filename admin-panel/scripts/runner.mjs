import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = path.resolve(appRoot, "..");
const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");
const [command, ...args] = process.argv.slice(2);

if (!command || !["dev", "build", "start"].includes(command)) {
  console.error("Usage: npm run <dev|build|start> --workspace @sumu/admin-panel [...args]");
  process.exit(1);
}

loadEnvConfig(repositoryRoot);

function readAdminSecret() {
  const envPath = path.join(repositoryRoot, ".env.local");
  const envText = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  const configured = process.env.ADMIN_AUTH_SECRET || envText.match(/^ADMIN_AUTH_SECRET=(.*)$/m)?.[1]?.trim();
  if (configured) return configured.replace(/^(["'])(.*)\1$/, "$2");
  if (process.env.NODE_ENV === "production") throw new Error("ADMIN_AUTH_SECRET must be set for the separate Admin login.");
  const generated = randomBytes(32).toString("base64url");
  appendFileSync(envPath, `${envText.endsWith("\n") || !envText ? "" : "\n"}ADMIN_AUTH_SECRET=${generated}\n`, { mode: 0o600 });
  return generated;
}

const env = { ...process.env, ADMIN_AUTH_SECRET: readAdminSecret() };
env.AUTH_SECRET = env.ADMIN_AUTH_SECRET;
env.AUTH_URL = env.ADMIN_AUTH_URL?.trim() || (env.NODE_ENV === "production" ? env.AUTH_URL : "http://localhost:4002");
const nextArgs = [require.resolve("next/dist/bin/next"), command];

if (command === "dev" || command === "start") {
  const port = env.ADMIN_PORT?.trim() || "4002";
  env.PORT = port;
  const filteredArgs = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--port" || args[index] === "-p") { index += 1; continue; }
    if (args[index].startsWith("--port=")) continue;
    filteredArgs.push(args[index]);
  }
  nextArgs.push(...filteredArgs, "--port", port);
} else {
  nextArgs.push(...args);
}

if (process.platform === "win32") {
  env.NEXT_TEST_WASM_DIR ??= path.dirname(require.resolve("@next/swc-wasm-nodejs"));
  if (command !== "start") nextArgs.push("--webpack");
}

const next = spawn(process.execPath, nextArgs, { cwd: appRoot, stdio: "inherit", env });
next.on("error", (error) => { console.error("Could not start the Admin app:", error.message); process.exitCode = 1; });
next.on("exit", (code, signal) => {
  if (signal) { process.kill(process.pid, signal); return; }
  process.exitCode = code ?? 1;
});
