import { getActiveProductsByIds } from "@/lib/catalog";
import { logError } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = url.searchParams.getAll("id").flatMap((value) => value.split(",")).filter(Boolean);
  if (ids.length > 100 || ids.some((id) => id.length > 80)) {
    return Response.json({ error: "Invalid product selection." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const products = await getActiveProductsByIds(ids);
    return Response.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    logError("catalog.query_failed", error);
    return Response.json({ error: "Catalog is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
