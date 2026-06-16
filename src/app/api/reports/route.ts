import { z } from "zod";
import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody, parseQuery } from "@/lib/route-handler";
import { createReportSchema } from "@/modules/reports/schema";
import { createReport, listReports, listReportThemes, listReportTags } from "@/modules/reports/service";

export const runtime = "nodejs";

const listQuerySchema = z.object({
  keyword: z.string().optional(),
  theme: z.string().optional(),
  tag: z.string().optional(),
  hasRead: z
    .union([z.literal("true"), z.literal("false")])
    .optional()
    .transform((value) => {
      if (value === "true") return true;
      if (value === "false") return false;
      return undefined;
    }),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = await parseBody(request, createReportSchema);
    const row = await createReport(input);
    return jsonOk(row, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const facet = url.searchParams.get("facet");
    if (facet === "themes") {
      const facets = await listReportThemes();
      return jsonOk(facets);
    }
    if (facet === "tags") {
      const facets = await listReportTags();
      return jsonOk(facets);
    }
    const query = parseQuery(listQuerySchema, Object.fromEntries(url.searchParams.entries()));
    const reports = await listReports(query);
    return jsonOk(reports);
  } catch (error) {
    return handleRouteError(error);
  }
}
