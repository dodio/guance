import { z } from "zod";
import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody, parseQuery } from "@/lib/route-handler";
import { createTaskJournalEntrySchema } from "@/modules/task-journals/schema";
import { addTaskJournalEntry, listTaskJournalEntries } from "@/modules/task-journals/service";

export const runtime = "nodejs";

const listQuerySchema = z.object({
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = await parseBody(request, createTaskJournalEntrySchema);
    const row = await addTaskJournalEntry(params.id, input);
    return jsonOk(row, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const url = new URL(request.url);
    const query = parseQuery(listQuerySchema, Object.fromEntries(url.searchParams.entries()));
    const rows = await listTaskJournalEntries(params.id, query.page, query.pageSize);
    return jsonOk(rows);
  } catch (error) {
    return handleRouteError(error);
  }
}
