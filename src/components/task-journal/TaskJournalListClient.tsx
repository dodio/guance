"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchApi } from "@/lib/client-api";
import { TaskJournalItem } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type TaskJournalListResp = {
  page: number;
  pageSize: number;
  total: number;
  items: TaskJournalItem[];
};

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

export function TaskJournalListClient() {
  const router = useRouter();
  const search = useSearchParams();
  const [data, setData] = useState<TaskJournalListResp>({ page: 1, pageSize: 20, total: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    briefMd: "",
    scope: "task-journal",
    tags: "",
    status: "OPEN" as TaskJournalItem["status"],
  });

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    const status = search.get("status");
    if (status) params.set("status", status);
    params.set("page", search.get("page") ?? "1");
    params.set("pageSize", search.get("pageSize") ?? "20");
    return params.toString();
  }, [search]);

  const loadData = useCallback(async () => {
    const resp = await fetchApi<TaskJournalListResp>(`/api/task-journals?${queryString}`);
    setData(resp);
  }, [queryString]);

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

  const buildUrl = (status?: string) => {
    const params = new URLSearchParams(search.toString());
    if (status) params.set("status", status);
    else params.delete("status");
    return `/task-journal?${params.toString()}`;
  };

  const createJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.briefMd.trim()) return;
    setCreating(true);
    try {
      await fetchApi("/api/task-journals", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          briefMd: form.briefMd.trim(),
          scope: form.scope.trim() || "task-journal",
          status: form.status,
          tags: form.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          createdBy: "user",
        }),
      });
      setForm({ title: "", briefMd: "", scope: "task-journal", tags: "", status: "OPEN" });
      await loadData();
      router.push(buildUrl(search.get("status") ?? undefined));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-[22px] font-medium text-[#171A20]">事项</h1>
        <p className="text-[14px] text-[#393C41]">追踪某一件事情的状态、备忘与执行记录，支持 AI 与人工共同追加。</p>
      </header>

      <form onSubmit={createJournal} className="space-y-3 rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <h2 className="text-[16px] font-medium text-[#171A20]">新增事项</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="事项标题"
            className="rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
          />
          <input
            value={form.scope}
            onChange={(e) => setForm((prev) => ({ ...prev, scope: e.target.value }))}
            placeholder="分类 scope，例如 research"
            className="rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
          />
          <input
            value={form.tags}
            onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
            placeholder="标签（逗号分隔）"
            className="rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
          />
          <Select value={form.status} onValueChange={(value) => setForm((prev) => ({ ...prev, status: value as TaskJournalItem["status"] }))}>
            <SelectTrigger aria-label="事项状态">
              <SelectValue placeholder="请选择事项状态" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <textarea
          value={form.briefMd}
          onChange={(e) => setForm((prev) => ({ ...prev, briefMd: e.target.value }))}
          rows={4}
          placeholder="事项背景/目标（支持 Markdown 文本）"
          className="w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
        />
        <button
          type="submit"
          disabled={creating}
          className="min-h-10 rounded-[4px] bg-[#3E6AE1] px-4 text-[14px] font-medium text-white disabled:opacity-50"
        >
          {creating ? "创建中..." : "创建事项"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-[14px]">
        <a href={buildUrl(undefined)} className="text-[#3E6AE1]">
          全部
        </a>
        {statusOptions.map((option) => (
          <span key={option.value} className="inline-flex items-center gap-2">
            <span className="text-[#EEEEEE]">|</span>
            <a href={buildUrl(option.value)} className="text-[#3E6AE1]">
              {option.label}
            </a>
          </span>
        ))}
      </div>

      <p className="text-[14px] text-[#5C5E62]">
        共 {data.total} 条 {loading ? "（加载中）" : ""}
      </p>

      <div className="grid gap-4">
        {data.items.map((item) => (
          <Link key={item.id} href={`/task-journal/${item.id}`} className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-[16px] font-medium text-[#171A20]">{item.title}</h2>
                <p className="text-[12px] text-[#5C5E62]">
                  {statusLabel[item.status]} · {item.scope}
                </p>
              </div>
              <p className="text-[12px] text-[#8E8E8E]">
                最近记录：{item.latestEventTime ? new Date(item.latestEventTime).toLocaleString() : "暂无"}
              </p>
            </div>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[14px] text-[#393C41]">{item.briefMd}</p>
            {item.tags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
                {item.tags.map((tag) => (
                  <span key={tag} className="rounded-[4px] bg-[#F4F4F4] px-2 py-1 text-[#5C5E62]">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </Link>
        ))}
      </div>

      {data.items.length === 0 ? <div className="text-[14px] text-[#8E8E8E]">暂无事项。</div> : null}
    </div>
  );
}
