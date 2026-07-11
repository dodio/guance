"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchApi } from "@/lib/client-api";
import { TaskJournalItem } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const statusOptions: Array<{ value: TaskJournalItem["status"]; label: string }> = [
  { value: "OPEN", label: "待开始" },
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "BLOCKED", label: "阻塞" },
  { value: "DONE", label: "完成" },
  { value: "ARCHIVED", label: "归档" },
];

export default function TaskJournalCreatePage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    briefMd: "",
    scope: "task-journal",
    tags: "",
    status: "OPEN" as TaskJournalItem["status"],
  });

  const createJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.briefMd.trim()) return;
    setCreating(true);
    try {
      const row = await fetchApi<TaskJournalItem>("/api/task-journals", {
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
      router.push(`/task-journal/${row.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[12px] text-[#5C5E62]">事项 / 新建</p>
          <h1 className="text-[22px] font-medium text-[#171A20]">新建事项</h1>
        </div>
        <Link href="/task-journal" className="text-[14px] text-[#3E6AE1]">
          返回列表
        </Link>
      </div>

      <form onSubmit={createJournal} className="space-y-3 rounded-[4px] border border-[#EEEEEE] bg-white p-4">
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
          <Select
            value={form.status}
            onValueChange={(value) => setForm((prev) => ({ ...prev, status: value as TaskJournalItem["status"] }))}
          >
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
          rows={6}
          placeholder="事项背景/目标（支持 Markdown 文本）"
          className="w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[16px] text-[#171A20] md:text-[14px]"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={creating}
            className="min-h-10 rounded-[4px] bg-[#3E6AE1] px-4 text-[14px] font-medium text-white disabled:opacity-50"
          >
            {creating ? "创建中..." : "创建事项"}
          </button>
          <Link
            href="/task-journal"
            className="inline-flex min-h-10 items-center rounded-[4px] border border-[#EEEEEE] px-4 text-[14px] text-[#393C41]"
          >
            取消
          </Link>
        </div>
      </form>
    </div>
  );
}
