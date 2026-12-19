type SafeLogValue = string | number | boolean | null;
type SafeLogContext = Record<string, SafeLogValue>;

const forbiddenContextKey = /email|phone|address|secret|token|password|body|payload|authorization|cookie/i;

function cleanContext(context: SafeLogContext = {}) {
  return Object.fromEntries(Object.entries(context)
    .filter(([key, value]) => !forbiddenContextKey.test(key) && /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) && (typeof value !== "string" || value.length <= 120))
    .slice(0, 12));
}

export function logInfo(event: string, context?: SafeLogContext) {
  console.info(JSON.stringify({ timestamp: new Date().toISOString(), level: "info", event, ...cleanContext(context) }));
}

export function logError(event: string, error?: unknown, context?: SafeLogContext) {
  const errorName = error instanceof Error ? error.name.slice(0, 80) : "UnknownError";
  console.error(JSON.stringify({ timestamp: new Date().toISOString(), level: "error", event, errorName, ...cleanContext(context) }));
}
