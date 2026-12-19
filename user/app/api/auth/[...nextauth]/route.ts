import { authConfigured, handlers } from "@/auth";

export const runtime = "nodejs";

export function GET(request: Parameters<typeof handlers.GET>[0]) {
  if (!authConfigured) return Response.json({ error: "Authentication unavailable" }, { status: 503 });
  return handlers.GET(request);
}

export function POST(request: Parameters<typeof handlers.POST>[0]) {
  if (!authConfigured) return Response.json({ error: "Authentication unavailable" }, { status: 503 });
  return handlers.POST(request);
}
