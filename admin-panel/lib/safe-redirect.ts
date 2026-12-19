export function safeAdminRedirect(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\u0000-\u001f\u007f]/u.test(value)) return "/";
  try {
    const destination = new URL(value, "http://admin.local");
    if (destination.origin !== "http://admin.local" || destination.pathname === "/login" || destination.pathname.startsWith("/api/")) return "/";
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}
