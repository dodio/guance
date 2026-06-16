import { jsonOk } from "@/lib/http";
import { handleRouteError, parseBody } from "@/lib/route-handler";
import { patchProposalSchema } from "@/modules/proposals/schema";
import { getProposalById, patchProposal } from "@/modules/proposals/service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const row = await getProposalById(params.id);
    return jsonOk(row);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = await parseBody(request, patchProposalSchema);
    const row = await patchProposal(params.id, input);
    return jsonOk(row);
  } catch (error) {
    return handleRouteError(error);
  }
}
