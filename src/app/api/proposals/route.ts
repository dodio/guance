import { z } from "zod";
import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody, parseQuery } from "@/lib/route-handler";
import { createProposalSchema } from "@/modules/proposals/schema";
import { createProposal, listProposals } from "@/modules/proposals/service";

export const runtime = "nodejs";

const listQuerySchema = z.object({
  status: z.enum(["PENDING", "WITHDRAWN", "REJECTED", "APPROVED"]).optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = await parseBody(request, createProposalSchema);
    const row = await createProposal(input);
    return jsonOk(row, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = parseQuery(listQuerySchema, Object.fromEntries(url.searchParams.entries()));
    const data = await listProposals(query);
    return jsonOk(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
