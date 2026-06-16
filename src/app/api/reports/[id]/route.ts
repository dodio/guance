import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody } from "@/lib/route-handler";
import { patchReportSchema } from "@/modules/reports/schema";
import { deleteReport, getReportById, patchReport } from "@/modules/reports/service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const report = await getReportById(params.id);
    return jsonOk(report);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = await parseBody(request, patchReportSchema);
    const report = await patchReport(params.id, input);
    return jsonOk(report);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    await deleteReport(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
