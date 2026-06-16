import fs from "node:fs";
import { env } from "@/lib/env";
import { handleRouteError } from "@/lib/route-handler";
import { extensionFromFilepath, assertReportFileExists, resolveReportAbsolutePath, mimeForExtension } from "@/lib/reports-path";
import { getReportById } from "@/modules/reports/service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const report = await getReportById(params.id);
    const absolute = resolveReportAbsolutePath(env.reportsDirectory, report.filepath);
    assertReportFileExists(absolute);
    const ext = extensionFromFilepath(report.filepath);
    const body = fs.readFileSync(absolute);
    const headers = new Headers();
    headers.set("Content-Type", mimeForExtension(ext));
    headers.set("Content-Disposition", `inline; filename="${encodeURIComponent(report.title)}.${ext}"`);
    return new Response(body, { status: 200, headers });
  } catch (error) {
    return handleRouteError(error);
  }
}
