import fs from "node:fs";
import { env } from "@/lib/env";
import { handleRouteError } from "@/lib/route-handler";
import {
  extensionFromFilepath,
  resolveReportAbsolutePath,
  assertReportFileExists,
  mimeForExtension,
  assertSafeRelativeFilepath,
} from "@/lib/reports-path";

export const runtime = "nodejs";

/**
 * Serve static report files from REPORTS_DIRECTORY.
 * GET /api/reports/static/<relative/file/path>
 * Query: ?download=1 → Content-Disposition: attachment
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const params = await context.params;
    const relativePath = params.path.join("/");
    assertSafeRelativeFilepath(relativePath);

    const absolute = resolveReportAbsolutePath(env.reportsDirectory, relativePath);
    assertReportFileExists(absolute);

    const body = fs.readFileSync(absolute);
    const ext = extensionFromFilepath(relativePath);
    const filename = relativePath.split("/").pop() ?? "report";

    const url = new URL(request.url);
    const download = url.searchParams.get("download") === "1";

    const headers = new Headers();
    headers.set("Content-Type", mimeForExtension(ext));
    headers.set(
      "Content-Disposition",
      download
        ? `attachment; filename="${encodeURIComponent(filename)}"`
        : `inline; filename="${encodeURIComponent(filename)}"`,
    );
    // Allow iframe embedding
    headers.set("X-Frame-Options", "SAMEORIGIN");

    return new Response(body, { status: 200, headers });
  } catch (error) {
    return handleRouteError(error);
  }
}
