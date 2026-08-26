"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchApi } from "@/lib/client-api";
import { TaskJournalItem } from "@/lib/types";
import { SearchableSelect } from "@/components/ui/searchable-select";

type TaskJournalListResp = {
  page: number;
  pageSize: number;
  total: number;
  items: TaskJournalItem[];
};

type ScopeFacet = { items: Array<{ scope: string; count: number }> };
type TagFacet = { items: Array<{ tag: string; count: number }> };

const statusLabel: Record<TaskJournalItem["status"], string> = {
  OPEN: "待开始",
  IN_PROGRESS: "进行中",
  BLOCKED: "阻塞",
  DONE: "完成",
  ARCHIVED: "归档",
};

const statusOptions: Array<{ value: TaskJournalItem["status"]; label: string }> = [
  { value: "OPEN", label: "待开始" },
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "BLOCKED", label: "阻塞" },
  { value: "DONE", label: "完成" },
  { value: "ARCHIVED", label: "归档" },
];

const statusBadgeClass: Record<TaskJournalItem["status"], string> = {
  OPEN: "bg-[#EAF0FF] text-[#2F5BD4]",
  IN_PROGRESS: "bg-[#FFF4E5] text-[#B36A00]",
  BLOCKED: "bg-[#FDEBEC] text-[#C0392B]",
  DONE: "bg-[#EEF7F0] text-[#1F7A3D]",
  ARCHIVED: "bg-[#F4F4F4] text-[#5C5E62]",
};

export function TaskJournalListClient() {
  const router = useRouter();
  const search = useSearchParams();
  const [data, setData] = useState<TaskJournalListResp>({ page: 1, pageSize: 20, total: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [scopeFacet, setScopeFacet] = useState<ScopeFacet | null>(null);
  const [tagFacet, setTagFacet] = useState<TagFacet | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    const status = search.get("status");
    const scope = search.get("scope");
    const tag = search.get("tag");
    if (status) params.set("status", status);
    if (scope) params.set("scope", scope);
    if (tag) params.set("tag", tag);
    params.set("page", search.get("page") ?? "1");
    params.set("pageSize", search.get("pageSize") ?? "20");
    return params.toString();
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        setLoading(true);
        const resp = await fetchApi<TaskJournalListResp>(`/api/task-journals?${queryString}`);
        if (!cancelled) setData(resp);
      } catch {
        if (!cancelled) setData({ page: 1, pageSize: 20, total: 0, items: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [queryString]);

  useEffect(() => {
    let cancelled = false;
    const loadFacets = async () => {
      try {
        const [scopes, tags] = await Promise.all([
          fetchApi<ScopeFacet>("/api/task-journals?facet=scopes"),
          fetchApi<TagFacet>("/api/task-journals?facet=tags"),
        ]);
        if (!cancelled) {
          setScopeFacet(scopes);
          setTagFacet(tags);
        }
      } catch {
        if (!cancelled) {
          setScopeFacet({ items: [] });
          setTagFacet({ items: [] });
        }
      }
    };
    void loadFacets();
    return () => {
      cancelled = true;
    };
  }, []);

  const buildListUrl = (extra: Record<string, string | undefined>) => {
    const params = new URLSearchParams(search.toString());
    Object.entries(extra).forEach(([k, v]) => {
      if (v === undefined || v === "") params.delete(k);
      else params.set(k, v);
    });
    params.delete("page");
    return `/task-journal?${params.toString()}`;
  };

  const currentStatus = search.get("status") ?? "";
  const currentScope = search.get("scope") ?? "";
  const currentTag = search.get("tag") ?? "";

  const scopeOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [{ value: "", label: "全部 scope" }];
    if (scopeFacet) {
      for (const row of scopeFacet.items) {
        opts.push({ value: row.scope, label: `${row.scope} (${row.count})` });
      }
    }
    return opts;
  }, [scopeFacet]);

  const tagOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [{ value: "", label: "全部标签" }];
    if (tagFacet) {
      for (const row of tagFacet.items) {
        opts.push({ value: row.tag, label: `${row.tag} (${row.count})` });
      }
    }
    return opts;
  }, [tagFacet]);

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-[22px] font-medium text-[#171A20]">事项</h1>
          <p className="text-[14px] text-[#393C41]">追踪某一件事情的状态、备忘与执行记录，支持 AI 与人工共同追加。</p>
        </div>
        <Link
          href="/task-journal/new"
          className="inline-flex min-h-10 shrink-0 items-center rounded-[4px] border border-[#EEEEEE] px-4 text-[14px] text-[#393C41] transition-colors hover:border-[#D0D0D0] hover:text-[#171A20]"
        >
          新建事项
        </Link>
      </header>

      <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <p className="mb-3 text-[12px] text-[#5C5E62]">状态</p>
            <div className="flex flex-wrap items-center gap-2 text-[14px]">
              <Link
                href={buildListUrl({ status: undefined })}
                className={`rounded-[4px] px-2 py-1 transition-colors ${
                  !currentStatus ? "bg-[#F4F4F4] text-[#171A20]" : "text-[#5C5E62] hover:bg-[#F4F4F4]"
                }`}
              >
                全部
              </Link>
              {statusOptions.map((option) => (
                <span key={option.value} className="inline-flex items-center gap-2">
                  <span className="text-[#EEEEEE]">|</span>
                  <Link
                    href={buildListUrl({ status: option.value })}
                    className={`rounded-[4px] px-2 py-1 transition-colors ${
                      currentStatus === option.value
                        ? "bg-[#F4F4F4] text-[#171A20]"
                        : "text-[#3E6AE1] hover:bg-[#EAF0FF]"
                    }`}
                  >
                    {option.label}
                  </Link>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-[#5C5E62]">筛选 scope</label>
            <SearchableSelect
              ariaLabel="scope"
              value={currentScope || "__all_scope"}
              options={scopeOptions.map((o) => ({ value: o.value || "__all_scope", label: o.label }))}
              onChange={(value) => router.push(buildListUrl({ scope: value === "__all_scope" ? undefined : value }))}
              triggerPlaceholder="请选择 scope"
              searchPlaceholder="搜索 scope..."
              emptyText="无匹配 scope"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-[#5C5E62]">筛选标签</label>
            <SearchableSelect
              ariaLabel="标签"
              value={currentTag || "__all_tag"}
              options={tagOptions.map((o) => ({ value: o.value || "__all_tag", label: o.label }))}
              onChange={(value) => router.push(buildListUrl({ tag: value === "__all_tag" ? undefined : value }))}
              triggerPlaceholder="请选择标签"
              searchPlaceholder="搜索标签..."
              emptyText="无匹配标签"
            />
          </div>
        </div>
      </div>

      <p className="text-[14px] text-[#5C5E62]">
        共 {data.total} 条 {loading ? "（加载中）" : ""}
      </p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.items.map((item) => (
          <article
            key={item.id}
            className="flex h-full flex-col rounded-[4px] border border-[#EEEEEE] bg-white p-4 transition-colors hover:border-[#D0D0D0]"
          >
            <div className="flex items-start justify-between gap-2">
              <Link href={`/task-journal/${item.id}`} className="min-w-0">
                <h2 className="line-clamp-2 text-[16px] font-medium leading-6 text-[#171A20] hover:text-[#3E6AE1]">
                  {item.title}
                </h2>
              </Link>
              <span
                className={`shrink-0 rounded-[4px] px-2 py-0.5 text-[12px] ${statusBadgeClass[item.status]}`}
              >
                {statusLabel[item.status]}
              </span>
            </div>

            <Link href={`/task-journal/${item.id}`} className="mt-2 line-clamp-3 flex-1 text-[14px] leading-6 text-[#393C41]">
              {item.briefMd}
            </Link>

            <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => router.push(buildListUrl({ scope: item.scope }))}
                className={`rounded-[4px] px-2 py-1 ${
                  currentScope === item.scope
                    ? "bg-[#EAF0FF] text-[#2F5BD4]"
                    : "bg-[#F4F4F4] text-[#5C5E62] hover:bg-[#EAF0FF] hover:text-[#2F5BD4]"
                }`}
              >
                scope：{item.scope}
              </button>
              {item.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => router.push(buildListUrl({ tag }))}
                  className={`rounded-[4px] px-2 py-1 ${
                    currentTag === tag
                      ? "bg-[#EAF0FF] text-[#2F5BD4]"
                      : "bg-[#F4F4F4] text-[#5C5E62] hover:bg-[#EAF0FF] hover:text-[#2F5BD4]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <p className="mt-3 text-[12px] text-[#8E8E8E]">
              最近记录：{item.latestEventTime ? new Date(item.latestEventTime).toLocaleString() : "暂无"}
            </p>
          </article>
        ))}
      </div>

      {data.items.length === 0 ? (
        <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-8 text-center text-[14px] text-[#8E8E8E]">
          暂无事项。
        </div>
      ) : null}
    </div>
  );
}
