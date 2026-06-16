import { randomUUID } from "node:crypto";
import { Repository } from "typeorm";
import { ProposalEntity, ProposalStatus } from "@/infrastructure/db/entities/ProposalEntity";
import { ensureDbReady } from "@/infrastructure/db/init";
import { HttpError } from "@/lib/http";
import { normalizePagination } from "@/lib/pagination";

const getRepo = async (): Promise<Repository<ProposalEntity>> => {
  const ds = await ensureDbReady();
  return ds.getRepository(ProposalEntity);
};

const mapProposal = (row: ProposalEntity) => ({
  id: row.id,
  title: row.title,
  body: row.body,
  status: row.status,
  note: row.note,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const assertTransition = (current: ProposalStatus, next: ProposalStatus) => {
  if (current === next) return;
  if (current !== "PENDING") {
    throw new HttpError(409, "INVALID_TRANSITION", "Only proposals in PENDING can change status");
  }
  if (!["APPROVED", "REJECTED", "WITHDRAWN"].includes(next)) {
    throw new HttpError(400, "INVALID_STATUS", "Invalid target status from PENDING");
  }
};

export const createProposal = async (input: { title: string; body: string; status?: ProposalStatus }) => {
  const repo = await getRepo();
  const status = input.status ?? "PENDING";
  const entity = repo.create({
    id: randomUUID(),
    title: input.title,
    body: input.body,
    status,
    note: null,
  });
  await repo.save(entity);
  return mapProposal(entity);
};

export const listProposals = async (query: { status?: ProposalStatus | null; page?: string | null; pageSize?: string | null }) => {
  const repo = await getRepo();
  const { page, pageSize, offset } = normalizePagination(query.page, query.pageSize);
  const qb = repo.createQueryBuilder("proposal");
  if (query.status) {
    qb.andWhere("proposal.status = :status", { status: query.status });
  }
  qb.orderBy("proposal.created_at", "DESC").offset(offset).limit(pageSize);
  const [rows, total] = await qb.getManyAndCount();
  return {
    page,
    pageSize,
    total,
    items: rows.map((row) => mapProposal(row)),
  };
};

export const getProposalById = async (id: string) => {
  const repo = await getRepo();
  const row = await repo.findOne({ where: { id } });
  if (!row) {
    throw new HttpError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
  }
  return mapProposal(row);
};

export const patchProposal = async (
  id: string,
  input: {
    status?: ProposalStatus;
    note?: string | null;
  },
) => {
  const repo = await getRepo();
  const row = await repo.findOne({ where: { id } });
  if (!row) {
    throw new HttpError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
  }

  if (input.status !== undefined) {
    assertTransition(row.status, input.status);
    row.status = input.status;
  }
  if (input.note !== undefined) {
    row.note = input.note;
  }
  await repo.save(row);
  return mapProposal(row);
};

export const countPendingProposals = async () => {
  const repo = await getRepo();
  return repo.count({ where: { status: "PENDING" } });
};
