"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchApi } from "@/lib/client-api";
import { ReportItem } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type ReportListResp = {
  page: number;
  pageSize: number;
  total: number;
  items: ReportItem[];
};

type ThemeFacet = { items: Array<{ theme: string; count: number }>; unthemed: number };
type TagFacet = { items: Array<{ tag: string; count: number }> };

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return text.toLowerCase().includes(q);
}

function fileTypeLabel(filepath: string): string {
  const ext = filepath.split(".").pop()?.toLowerCase() ?? "";
  if (!ext) return "未知";
  if (ext === "md" || ext === "markdown") return "Markdown";
  if (ext === "html" || ext === "htm") return "HTML";
  if (ext === "pdf") return "PDF";
  return ext.toUpperCase();
}

export function ReportsListClient() {
  const router = useRouter();
  const search = useSearchParams();
  const [data, setData] = useState<ReportListResp>({ page: 1, pageSize: 20, total: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [themeFacet, setThemeFacet] = useState<ThemeFacet | null>(null);
  const [tagFacet, setTagFacet] = useState<TagFacet | null>(null);
  const [themeSearch, setThemeSearch] = useState("");
  const [tagSearch, setTagSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    const theme = search.get("theme");
    const tag = search.get("tag");
    const hasRead = search.get("hasRead");
    const keyword = search.get("keyword");
    if (keyword) params.set("keyword", keyword);
    if (theme) params.set("theme", theme);
    if (tag) params.set("tag", tag);
    if (hasRead === "true" || hasRead === "false") params.set("hasRead", hasRead);
    params.set("page", search.get("page") ?? "1");
    params.set("pageSize", search.get("pageSize") ?? "20");
    return params.toString();
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        setLoading(true);
        const resp = await fetchApi<ReportListResp>(`/api/reports?${queryString}`);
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
        const [th, tg] = await Promise.all([
          fetchApi<ThemeFacet>("/api/reports?facet=themes"),
          fetchApi<TagFacet>("/api/reports?facet=tags"),
        ]);
        if (!cancelled) {
          setThemeFacet(th);
          setTagFacet(tg);
        }
      } catch {
        if (!cancelled) {
          setThemeFacet({ items: [], unthemed: 0 });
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
    return `/reports?${params.toString()}`;
  };

  const currentTheme = search.get("theme") ?? "";
  const currentTag = search.get("tag") ?? "";
  const currentHasRead = search.get("hasRead");

  const themeOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [
      { value: "", label: "全部主题" },
      { value: "__empty__", label: `未分类 (${themeFacet?.unthemed ?? 0})` },
    ];
    if (themeFacet) {
      for (const row of themeFacet.items) {
        opts.push({ value: row.theme, label: `${row.theme} (${row.count})` });
      }
    }
    return opts.filter((o) => o.value === currentTheme || fuzzyMatch(themeSearch, o.label));
  }, [themeFacet, themeSearch, currentTheme]);

  const tagOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [{ value: "", label: "全部标签" }];
    if (tagFacet) {
      for (const row of tagFacet.items) {
        opts.push({ value: row.tag, label: `${row.tag} (${row.count})` });
      }
    }
    return opts.filter((o) => o.value === currentTag || fuzzyMatch(tagSearch, o.label));
  }, [tagFacet, tagSearch, currentTag]);

  const openReport = async (item: ReportItem) => {
    void fetchApi(`/api/reports/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ hasRead: true }),
    }).catch(() => {});
    router.push(`/reports/view?path=${encodeURIComponent(item.filepath)}`);
  };

  const deleteReport = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("确定删除该条报告索引？磁盘文件不会删除。")) return;
    setDeletingId(id);
    try {
      await fetchApi(`/api/reports/${id}`, { method: "DELETE" });
      setData((prev) => ({ ...prev, items: prev.items.filter((x) => x.id !== id), total: Math.max(0, prev.total - 1) }));
    } catch {
      /* ignore */
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-[22px] font-medium leading-[1.2] text-[#171A20]">研究报告</h1>
        <p className="text-[14px] text-[#393C41]">正文在报告目录磁盘；此处为索引。点击卡片进入目录阅览器并标记已读。</p>
      </header>

      <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <p className="mb-3 text-[12px] text-[#5C5E62]">阅读状态</p>
            <div className="flex flex-wrap items-center gap-2 text-[14px]">
              <Link
                href={buildListUrl({ hasRead: undefined })}
                className={`rounded-[4px] px-2 py-1 transition-colors ${
                  !currentHasRead ? "bg-[#F4F4F4] text-[#171A20]" : "text-[#5C5E62] hover:bg-[#F4F4F4]"
                }`}
              >
                全部
              </Link>
              <span className="text-[#EEEEEE]">|</span>
              <Link
                href={buildListUrl({ hasRead: "false" })}
                className={`rounded-[4px] px-2 py-1 transition-colors ${
                  currentHasRead === "false" ? "bg-[#EAF0FF] text-[#2F5BD4]" : "text-[#3E6AE1] hover:bg-[#EAF0FF]"
                }`}
              >
                未读
              </Link>
              <span className="text-[#EEEEEE]">|</span>
              <Link
                href={buildListUrl({ hasRead: "true" })}
                className={`rounded-[4px] px-2 py-1 transition-colors ${
                  currentHasRead === "true" ? "bg-[#EEF7F0] text-[#1F7A3D]" : "text-[#1F7A3D] hover:bg-[#EEF7F0]"
                }`}
              >
                已读
              </Link>
            </div>
          </div>

          <div>
            <label htmlFor="theme-filter" className="mb-1 block text-[12px] text-[#5C5E62]">
              筛选主题列表
            </label>
            <input
              id="theme-filter"
              type="search"
              placeholder="模糊匹配主题名…"
              value={themeSearch}
              onChange={(e) => setThemeSearch(e.target.value)}
              className="mb-2 w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
            />
            <Select
              value={currentTheme || "__all_theme"}
              onValueChange={(value) => router.push(buildListUrl({ theme: value === "__all_theme" ? undefined : value }))}
            >
              <SelectTrigger aria-label="主题">
                <SelectValue placeholder="请选择主题" />
              </SelectTrigger>
              <SelectContent>
                {themeOptions.map((o) => (
                  <SelectItem key={o.value || "__all_theme"} value={o.value || "__all_theme"}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor="tag-filter" className="mb-1 block text-[12px] text-[#5C5E62]">
              筛选标签列表
            </label>
            <input
              id="tag-filter"
              type="search"
              placeholder="模糊匹配标签…"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              className="mb-2 w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
            />
            <Select
              value={currentTag || "__all_tag"}
              onValueChange={(value) => router.push(buildListUrl({ tag: value === "__all_tag" ? undefined : value }))}
            >
              <SelectTrigger aria-label="标签">
                <SelectValue placeholder="请选择标签" />
              </SelectTrigger>
              <SelectContent>
                {tagOptions.map((o) => (
                  <SelectItem key={o.value || "__all_tag"} value={o.value || "__all_tag"}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="text-[14px] text-[#5C5E62]">
        共 {data.total} 条 {loading ? "（加载中）" : ""}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {data.items.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => void openReport(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                void openReport(item);
              }
            }}
            className="cursor-pointer rounded-[4px] border border-[#EEEEEE] bg-white p-4 text-left outline-none transition-colors hover:border-[#D0D0D0]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[16px] font-medium text-[#171A20]">{item.title}</span>
              <button
                type="button"
                disabled={deletingId === item.id}
                onClick={(e) => void deleteReport(e, item.id)}
                className="shrink-0 rounded-[4px] px-2 py-1 text-[12px] text-[#5C5E62] hover:bg-[#F4F4F4] hover:text-[#171A20]"
              >
                删除
              </button>
            </div>
            <p className="mt-2 line-clamp-3 text-[14px] text-[#393C41]">{item.summary ?? "无摘要"}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
              <span className="rounded-[4px] bg-[#F4F4F4] px-2 py-1 text-[#5C5E62]">
                类型：{fileTypeLabel(item.filepath)}
              </span>
              <span className="rounded-[4px] bg-[#F4F4F4] px-2 py-1 text-[#5C5E62]">
                主题：{item.theme || "未分类"}
              </span>
              {item.tags.length > 0 ? (
                <span className="rounded-[4px] bg-[#F4F4F4] px-2 py-1 text-[#5C5E62]">
                  标签：{item.tags.join(", ")}
                </span>
              ) : null}
              <span
                className={`rounded-[4px] px-2 py-1 ${
                  item.hasRead ? "bg-[#EEF7F0] text-[#1F7A3D]" : "bg-[#EAF0FF] text-[#2F5BD4]"
                }`}
              >
                {item.hasRead ? "已读" : "未读"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {data.items.length === 0 ? <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-8 text-[14px] text-[#8E8E8E]">暂无报告数据。</div> : null}
    </div>
  );
}
