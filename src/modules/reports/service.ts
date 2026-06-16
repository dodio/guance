import { randomUUID } from "node:crypto";
import { Repository } from "typeorm";
import { ReportEntity } from "@/infrastructure/db/entities/ReportEntity";
import { ensureDbReady } from "@/infrastructure/db/init";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { normalizePagination } from "@/lib/pagination";
import { safeParseJsonArray } from "@/lib/json";
import { normalizeReportFilepathForDisplay, normalizeReportFilepathInput } from "@/lib/reports-path";

const getRepo = async (): Promise<Repository<ReportEntity>> => {
  const ds = await ensureDbReady();
  return ds.getRepository(ReportEntity);
};

const mapReport = (row: ReportEntity) => ({
  id: row.id,
  title: row.title,
  filepath: normalizeReportFilepathForDisplay(row.filepath, env.reportsDirectory),
  summary: row.summary,
  tags: safeParseJsonArray(row.tagsJson),
  theme: row.theme,
  hasRead: row.hasRead === 1,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

export const createReport = async (input: {
  title: string;
  filepath: string;
  summary?: string | null;
  tags?: string[];
  theme?: string;
  hasRead?: boolean;
}) => {
  const repo = await getRepo();
  const entity = repo.create({
    id: randomUUID(),
    title: input.title,
    filepath: normalizeReportFilepathInput(input.filepath, env.reportsDirectory),
    summary: input.summary ?? null,
    tagsJson: JSON.stringify(input.tags ?? []),
    theme: input.theme ?? "",
    hasRead: input.hasRead === true ? 1 : 0,
  });
  await repo.save(entity);
  return mapReport(entity);
};

export const listReports = async (query: {
  keyword?: string | null;
  theme?: string | null;
  tag?: string | null;
  hasRead?: boolean | null;
  page?: string | null;
  pageSize?: string | null;
}) => {
  const repo = await getRepo();
  const { page, pageSize, offset } = normalizePagination(query.page, query.pageSize);
  const qb = repo.createQueryBuilder("report");
  if (query.keyword) {
    qb.andWhere("(report.title LIKE :keyword OR report.summary LIKE :keyword)", {
      keyword: `%${query.keyword}%`,
    });
  }
  if (query.theme === "__empty__") {
    qb.andWhere("(report.theme IS NULL OR report.theme = '')");
  } else if (query.theme !== undefined && query.theme !== null && query.theme !== "") {
    qb.andWhere("report.theme = :theme", { theme: query.theme });
  }
  if (query.tag) {
    qb.andWhere(`EXISTS (SELECT 1 FROM json_each(report.tags_json) WHERE value = :tag)`, {
      tag: query.tag,
    });
  }
  if (query.hasRead === true) {
    qb.andWhere("report.has_read = 1");
  } else if (query.hasRead === false) {
    qb.andWhere("report.has_read = 0");
  }
  qb.orderBy("report.created_at", "DESC");
  qb.offset(offset).limit(pageSize);

  const [rows, total] = await qb.getManyAndCount();
  return {
    page,
    pageSize,
    total,
    items: rows.map((row) => mapReport(row)),
  };
};

export const getReportById = async (reportId: string) => {
  const repo = await getRepo();
  const row = await repo.findOne({ where: { id: reportId } });
  if (!row) {
    throw new HttpError(404, "REPORT_NOT_FOUND", "Report not found");
  }
  return mapReport(row);
};

export const patchReport = async (reportId: string, input: { hasRead?: boolean }) => {
  const repo = await getRepo();
  const row = await repo.findOne({ where: { id: reportId } });
  if (!row) {
    throw new HttpError(404, "REPORT_NOT_FOUND", "Report not found");
  }
  if (input.hasRead !== undefined) {
    row.hasRead = input.hasRead ? 1 : 0;
  }
  await repo.save(row);
  return mapReport(row);
};

export const deleteReport = async (reportId: string) => {
  const repo = await getRepo();
  const row = await repo.findOne({ where: { id: reportId } });
  if (!row) {
    throw new HttpError(404, "REPORT_NOT_FOUND", "Report not found");
  }
  await repo.remove(row);
};

export const listReportThemes = async () => {
  const repo = await getRepo();
  const rows = await repo
    .createQueryBuilder("report")
    .select("report.theme", "theme")
    .addSelect("COUNT(report.id)", "count")
    .where("report.theme IS NOT NULL AND report.theme != ''")
    .groupBy("report.theme")
    .orderBy("count", "DESC")
    .getRawMany<{ theme: string; count: string }>();

  const items = rows.map((row) => ({
    theme: row.theme,
    count: Number(row.count),
  }));

  const unthemed = await repo
    .createQueryBuilder("report")
    .where("report.theme IS NULL OR report.theme = ''")
    .getCount();

  return { items, unthemed };
};

export const listReportTags = async () => {
  const repo = await getRepo();
  const rows = await repo.find({ select: ["tagsJson"] });
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const t of safeParseJsonArray(row.tagsJson)) {
      const tag = String(t).trim();
      if (!tag) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  const items = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  return { items };
};
