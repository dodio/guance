import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody, parseQuery } from "@/lib/route-handler";
import { createTaskJournalSchema, listTaskJournalQuerySchema } from "@/modules/task-journals/schema";
import {
  createTaskJournal,
  listTaskJournalScopes,
  listTaskJournalTags,
  listTaskJournals,
} from "@/modules/task-journals/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const input = await parseBody(request, createTaskJournalSchema);
    const row = await createTaskJournal(input);
    return jsonOk(row, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const facet = url.searchParams.get("facet");
    if (facet === "scopes") {
      const facets = await listTaskJournalScopes();
      return jsonOk(facets);
    }
    if (facet === "tags") {
      const facets = await listTaskJournalTags();
      return jsonOk(facets);
    }
    const query = parseQuery(listTaskJournalQuerySchema, Object.fromEntries(url.searchParams.entries()));
    const data = await listTaskJournals(query);
    return jsonOk(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
