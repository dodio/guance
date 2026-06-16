import { jsonOk } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  return jsonOk({
    status: "ok",
    service: "sight-trade-service",
    now: new Date().toISOString(),
  });
}
