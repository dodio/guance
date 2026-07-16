import { randomUUID } from "node:crypto";
import { TaskJournalEntity, TaskJournalStatus } from "@/infrastructure/db/entities/TaskJournalEntity";
import {
  TaskJournalEntryEntity,
  TaskJournalEntryType,
  TaskJournalSourceType,
} from "@/infrastructure/db/entities/TaskJournalEntryEntity";
import { ensureDbReady } from "@/infrastructure/db/init";
import { HttpError } from "@/lib/http";
import { normalizePagination } from "@/lib/pagination";

const mapTaskJournal = (journal: TaskJournalEntity) => ({
  id: journal.id,
  title: journal.title,
  briefMd: journal.briefMd,
  scope: journal.scope,
  status: journal.status,
  tags: JSON.parse(journal.tagsJson || "[]") as string[],
  createdBy: journal.createdBy,
  startedAt: journal.startedAt,
  endedAt: journal.endedAt,
  createdAt: journal.createdAt,
  updatedAt: journal.updatedAt,
});

const mapTaskJournalEntry = (entry: TaskJournalEntryEntity) => ({
  id: entry.id,
  journalId: entry.journalId,
  entryType: entry.entryType,
  sourceType: entry.sourceType,
  message: entry.message,
  payload: JSON.parse(entry.payloadJson || "{}"),
  eventTime: entry.eventTime,
  createdAt: entry.createdAt,
});

const getRepos = async () => {
  const ds = await ensureDbReady();
  return {
    journalRepo: ds.getRepository(TaskJournalEntity),
    entryRepo: ds.getRepository(TaskJournalEntryEntity),
  };
};

export const createTaskJournal = async (input: {
  title: string;
  briefMd: string;
  scope: string;
  tags: string[];
  createdBy?: string | null;
  status: TaskJournalStatus;
  startedAt?: string;
}) => {
  const { journalRepo, entryRepo } = await getRepos();
  const journal = journalRepo.create({
    id: randomUUID(),
    title: input.title,
    briefMd: input.briefMd,
    scope: input.scope,
    tagsJson: JSON.stringify(input.tags ?? []),
    createdBy: input.createdBy ?? null,
    status: input.status,
    startedAt: input.startedAt ? new Date(input.startedAt) : new Date(),
    endedAt: input.status === "DONE" || input.status === "ARCHIVED" ? new Date() : null,
  });
  await journalRepo.save(journal);

  const entry = entryRepo.create({
    id: randomUUID(),
    journalId: journal.id,
    entryType: "LOG",
    sourceType: "SYSTEM",
    message: "Task journal created",
    payloadJson: JSON.stringify({ status: journal.status }),
    eventTime: new Date(),
  });
  await entryRepo.save(entry);

  return mapTaskJournal(journal);
};

export const listTaskJournals = async (query: {
  status?: TaskJournalStatus | null;
  scope?: string | null;
  tag?: string | null;
  page?: string | null;
  pageSize?: string | null;
}) => {
  const { journalRepo, entryRepo } = await getRepos();
  const { page, pageSize, offset } = normalizePagination(query.page, query.pageSize);
  const qb = journalRepo.createQueryBuilder("journal");
  if (query.status) {
    qb.andWhere("journal.status = :status", { status: query.status });
  }
  if (query.scope) {
    qb.andWhere("journal.scope = :scope", { scope: query.scope });
  }
  if (query.tag) {
    qb.andWhere(`EXISTS (SELECT 1 FROM json_each(journal.tags_json) WHERE value = :tag)`, {
      tag: query.tag,
    });
  }
  qb.orderBy("journal.created_at", "DESC").offset(offset).limit(pageSize);
  const [rows, total] = await qb.getManyAndCount();

  const ids = rows.map((row) => row.id);
  const latestEventByJournal = new Map<string, Date>();
  if (ids.length > 0) {
    const entries = await entryRepo
      .createQueryBuilder("entry")
      .where("entry.journal_id IN (:...ids)", { ids })
      .orderBy("entry.event_time", "DESC")
      .addOrderBy("entry.id", "DESC")
      .getMany();

    for (const entry of entries) {
      if (!latestEventByJournal.has(entry.journalId)) {
        latestEventByJournal.set(entry.journalId, entry.eventTime);
      }
    }
  }

  return {
    page,
    pageSize,
    total,
    items: rows.map((row) => ({
      ...mapTaskJournal(row),
      latestEventTime: latestEventByJournal.get(row.id) ?? null,
    })),
  };
};

const parseTagsJson = (tagsJson: string) => {
  try {
    const parsed = JSON.parse(tagsJson || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export const listTaskJournalScopes = async () => {
  const { journalRepo } = await getRepos();
  const rows = await journalRepo
    .createQueryBuilder("journal")
    .select("journal.scope", "scope")
    .addSelect("COUNT(*)", "count")
    .groupBy("journal.scope")
    .orderBy("count", "DESC")
    .addOrderBy("journal.scope", "ASC")
    .getRawMany<{ scope: string; count: string }>();

  return {
    items: rows.map((row) => ({ scope: row.scope, count: Number(row.count) })),
  };
};

export const listTaskJournalTags = async () => {
  const { journalRepo } = await getRepos();
  const rows = await journalRepo.find({ select: ["tagsJson"] });
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const tag of parseTagsJson(row.tagsJson)) {
      const normalized = tag.trim();
      if (!normalized) continue;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    }
  }
  const items = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  return { items };
};

export const getTaskJournalById = async (journalId: string) => {
  const { journalRepo } = await getRepos();
  const journal = await journalRepo.findOne({ where: { id: journalId } });
  if (!journal) {
    throw new HttpError(404, "TASK_JOURNAL_NOT_FOUND", "Task journal not found");
  }
  return mapTaskJournal(journal);
};

export const patchTaskJournal = async (
  journalId: string,
  input: {
    title?: string;
    briefMd?: string;
    scope?: string;
    tags?: string[];
    status?: TaskJournalStatus;
  },
) => {
  const { journalRepo, entryRepo } = await getRepos();
  const journal = await journalRepo.findOne({ where: { id: journalId } });
  if (!journal) {
    throw new HttpError(404, "TASK_JOURNAL_NOT_FOUND", "Task journal not found");
  }

  const before = {
    title: journal.title,
    briefMd: journal.briefMd,
    scope: journal.scope,
    tags: JSON.parse(journal.tagsJson || "[]") as string[],
    status: journal.status,
    endedAt: journal.endedAt,
  };

  const changed: Record<string, unknown> = {};
  const changeNotes: string[] = [];
  if (input.title !== undefined) {
    journal.title = input.title;
    changed.title = input.title;
    if (before.title !== input.title) changeNotes.push(`title: ${before.title} → ${input.title}`);
  }
  if (input.briefMd !== undefined) {
    journal.briefMd = input.briefMd;
    changed.briefMd = input.briefMd;
    if (before.briefMd !== input.briefMd) changeNotes.push("briefMd: (updated)");
  }
  if (input.scope !== undefined) {
    journal.scope = input.scope;
    changed.scope = input.scope;
    if (before.scope !== input.scope) changeNotes.push(`scope: ${before.scope} → ${input.scope}`);
  }
  if (input.tags !== undefined) {
    journal.tagsJson = JSON.stringify(input.tags);
    changed.tags = input.tags;
    const prev = new Set(before.tags.map((x) => String(x).trim()).filter(Boolean));
    const next = new Set(input.tags.map((x) => String(x).trim()).filter(Boolean));
    const added = [...next].filter((x) => !prev.has(x));
    const removed = [...prev].filter((x) => !next.has(x));
    if (added.length || removed.length) {
      changeNotes.push(
        `tags: ${added.length ? `+${added.join(",")}` : ""}${added.length && removed.length ? " " : ""}${
          removed.length ? `-${removed.join(",")}` : ""
        }`.trim(),
      );
    }
  }
  if (input.status !== undefined) {
    journal.status = input.status;
    changed.status = input.status;
    if (before.status !== input.status) changeNotes.push(`status: ${before.status} → ${input.status}`);
    if (input.status === "DONE" || input.status === "ARCHIVED") {
      journal.endedAt = new Date();
    } else {
      journal.endedAt = null;
    }
  }
  await journalRepo.save(journal);

  if (changeNotes.length === 0) {
    return mapTaskJournal(journal);
  }

  const entry = entryRepo.create({
    id: randomUUID(),
    journalId,
    entryType: "LOG",
    sourceType: "SYSTEM",
    message: `Task journal updated: ${changeNotes.join("; ")}`,
    payloadJson: JSON.stringify({
      changed,
      before,
      after: {
        title: journal.title,
        briefMd: journal.briefMd,
        scope: journal.scope,
        tags: JSON.parse(journal.tagsJson || "[]") as string[],
        status: journal.status,
        endedAt: journal.endedAt,
      },
    }),
    eventTime: new Date(),
  });
  await entryRepo.save(entry);

  return mapTaskJournal(journal);
};

export const addTaskJournalEntry = async (
  journalId: string,
  input: {
    entryType: TaskJournalEntryType;
    sourceType: TaskJournalSourceType;
    message: string;
    payload?: Record<string, unknown>;
    eventTime?: string;
  },
) => {
  const { journalRepo, entryRepo } = await getRepos();
  const journal = await journalRepo.findOne({ where: { id: journalId } });
  if (!journal) {
    throw new HttpError(404, "TASK_JOURNAL_NOT_FOUND", "Task journal not found");
  }
  const entry = entryRepo.create({
    id: randomUUID(),
    journalId,
    entryType: input.entryType,
    sourceType: input.sourceType,
    message: input.message,
    payloadJson: JSON.stringify(input.payload ?? {}),
    eventTime: input.eventTime ? new Date(input.eventTime) : new Date(),
  });
  await entryRepo.save(entry);
  return mapTaskJournalEntry(entry);
};

export const listTaskJournalEntries = async (journalId: string, page?: string | null, pageSize?: string | null) => {
  const { journalRepo, entryRepo } = await getRepos();
  const journal = await journalRepo.findOne({ where: { id: journalId } });
  if (!journal) {
    throw new HttpError(404, "TASK_JOURNAL_NOT_FOUND", "Task journal not found");
  }

  const { page: p, pageSize: ps, offset } = normalizePagination(page, pageSize);
  const [rows, total] = await entryRepo.findAndCount({
    where: { journalId },
    order: { eventTime: "DESC" },
    skip: offset,
    take: ps,
  });

  return {
    page: p,
    pageSize: ps,
    total,
    items: rows.map((row) => mapTaskJournalEntry(row)),
  };
};
