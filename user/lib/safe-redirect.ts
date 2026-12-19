export function safeInternalRedirect(value: unknown, fallback = "/profile") {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/u.test(value)
  ) return fallback;

  try {
    const target = new URL(value, "http://localhost");
    if (target.origin !== "http://localhost") return fallback;
    if (target.pathname === "/admin" || target.pathname.startsWith("/admin/")) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
