"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MarkdownOrPlain } from "@/components/markdown/MarkdownOrPlain";
import { fetchApi } from "@/lib/client-api";
import { TaskJournalEntryItem, TaskJournalItem } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EntriesResp = {
  items: TaskJournalEntryItem[];
};

const statusOptions: Array<{ value: TaskJournalItem["status"]; label: string }> = [
  { value: "OPEN", label: "待开始" },
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "BLOCKED", label: "阻塞" },
  { value: "DONE", label: "完成" },
  { value: "ARCHIVED", label: "归档" },
];

const entryTypeOptions: Array<{ value: TaskJournalEntryItem["entryType"]; label: string }> = [
  { value: "MEMO", label: "备忘" },
  { value: "LOG", label: "日志" },
  { value: "DECISION", label: "决策" },
  { value: "ACTION", label: "动作" },
];

const sourceTypeOptions: Array<{ value: TaskJournalEntryItem["sourceType"]; label: string }> = [
  { value: "HUMAN", label: "人工" },
  { value: "AI", label: "AI" },
  { value: "SYSTEM", label: "系统" },
];

export default function TaskJournalDetailPage() {
  const params = useParams<{ id: string }>();
  const [journal, setJournal] = useState<TaskJournalItem | null>(null);
  const [entries, setEntries] = useState<TaskJournalEntryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [entryForm, setEntryForm] = useState({
    entryType: "MEMO" as TaskJournalEntryItem["entryType"],
    sourceType: "HUMAN" as TaskJournalEntryItem["sourceType"],
    message: "",
  });

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const id = params.id;
      if (!id) return;
      try {
        setLoading(true);
        const [j, e] = await Promise.all([
          fetchApi<TaskJournalItem>(`/api/task-journals/${id}`),
          fetchApi<EntriesResp>(`/api/task-journals/${id}/entries?page=1&pageSize=100`),
        ]);
        if (cancelled) return;
        setJournal(j);
        setEntries(e.items);
      } catch {
        if (!cancelled) {
          setJournal(null);
          setEntries([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const reload = async () => {
    const id = params.id;
    if (!id) return;
    const [j, e] = await Promise.all([
      fetchApi<TaskJournalItem>(`/api/task-journals/${id}`),
      fetchApi<EntriesResp>(`/api/task-journals/${id}/entries?page=1&pageSize=100`),
    ]);
    setJournal(j);
    setEntries(e.items);
  };

  const updateStatus = async (status: TaskJournalItem["status"]) => {
    if (!params.id) return;
    setBusy(true);
    try {
      await fetchApi(`/api/task-journals/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!params.id || !entryForm.message.trim()) return;
    setBusy(true);
    try {
      await fetchApi(`/api/task-journals/${params.id}/entries`, {
        method: "POST",
        body: JSON.stringify({
          entryType: entryForm.entryType,
          sourceType: entryForm.sourceType,
          message: entryForm.message.trim(),
        }),
      });
      setEntryForm((prev) => ({ ...prev, message: "" }));
      await reload();
    } finally {
      setBusy(false);
    }
  };

  if (loading && !journal) {
    return <div className="text-[14px] text-[#8E8E8E]">加载事项中...</div>;
  }

  if (!journal) {
    return <div className="text-[14px] text-[#8E8E8E]">事项不存在或无权限。</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[12px] text-[#5C5E62]">事项 / {journal.title}</p>
          <h1 className="text-[22px] font-medium text-[#171A20]">{journal.title}</h1>
        </div>
        <Link href="/task-journal" className="text-[14px] text-[#3E6AE1]">
          返回列表
        </Link>
      </div>

      <div className="space-y-3 rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <MarkdownOrPlain content={journal.briefMd} />
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={busy}
              onClick={() => void updateStatus(option.value)}
              className={
                journal.status === option.value
                  ? "min-h-10 rounded-[4px] bg-[#3E6AE1] px-4 text-[14px] font-medium text-white"
                  : "min-h-10 rounded-[4px] border border-[#EEEEEE] bg-white px-4 text-[14px] text-[#393C41]"
              }
            >
              {option.label}
            </button>
          ))}
        </div>
        {journal.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2 text-[12px]">
            {journal.tags.map((tag) => (
              <span key={tag} className="rounded-[4px] bg-[#F4F4F4] px-2 py-1 text-[#5C5E62]">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <form onSubmit={addEntry} className="space-y-3 rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <h2 className="text-[16px] font-medium text-[#171A20]">添加记录</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Select
            value={entryForm.entryType}
            onValueChange={(value) => setEntryForm((prev) => ({ ...prev, entryType: value as TaskJournalEntryItem["entryType"] }))}
          >
            <SelectTrigger aria-label="记录类型">
              <SelectValue placeholder="请选择记录类型" />
            </SelectTrigger>
            <SelectContent>
              {entryTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={entryForm.sourceType}
            onValueChange={(value) => setEntryForm((prev) => ({ ...prev, sourceType: value as TaskJournalEntryItem["sourceType"] }))}
          >
            <SelectTrigger aria-label="记录来源">
              <SelectValue placeholder="请选择记录来源" />
            </SelectTrigger>
            <SelectContent>
              {sourceTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <textarea
          rows={3}
          value={entryForm.message}
          onChange={(e) => setEntryForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="记录本次备忘、观察、决策或执行动作"
          className="w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[14px] text-[#171A20]"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-10 rounded-[4px] bg-[#3E6AE1] px-4 text-[14px] font-medium text-white disabled:opacity-50"
        >
          添加记录
        </button>
      </form>

      <div className="space-y-3 rounded-[4px] border border-[#EEEEEE] bg-white p-4">
        <h2 className="text-[16px] font-medium text-[#171A20]">记录时间线</h2>
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-[4px] bg-[#F4F4F4] p-3">
              <p className="text-[12px] text-[#5C5E62]">
                {entry.sourceType} / {entry.entryType} / {new Date(entry.eventTime).toLocaleString()}
              </p>
              <MarkdownOrPlain content={entry.message} className="mt-1" />
            </li>
          ))}
          {entries.length === 0 ? <li className="text-[14px] text-[#8E8E8E]">暂无记录。</li> : null}
        </ul>
      </div>
    </div>
  );
}
