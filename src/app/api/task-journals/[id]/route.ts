import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody } from "@/lib/route-handler";
import { patchTaskJournalSchema } from "@/modules/task-journals/schema";
import { getTaskJournalById, patchTaskJournal } from "@/modules/task-journals/service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const row = await getTaskJournalById(params.id);
    return jsonOk(row);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = await parseBody(request, patchTaskJournalSchema);
    const row = await patchTaskJournal(params.id, input);
    return jsonOk(row);
  } catch (error) {
    return handleRouteError(error);
  }
}
