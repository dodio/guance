"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchApi } from "@/lib/client-api";
import { ProposalItem } from "@/lib/types";

type ProposalListResp = {
  page: number;
  pageSize: number;
  total: number;
  items: ProposalItem[];
};

const statusLabel: Record<ProposalItem["status"], string> = {
  PENDING: "待审核",
  WITHDRAWN: "已撤回",
  REJECTED: "已拒绝",
  APPROVED: "已同意",
};

export function ProposalsListClient() {
  const search = useSearchParams();
  const [data, setData] = useState<ProposalListResp>({ page: 1, pageSize: 50, total: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    const status = search.get("status");
    if (status) params.set("status", status);
    params.set("page", search.get("page") ?? "1");
    params.set("pageSize", search.get("pageSize") ?? "50");
    return params.toString();
  }, [search]);

  const reload = useCallback(async () => {
    const resp = await fetchApi<ProposalListResp>(`/api/proposals?${queryString}`);
    setData(resp);
  }, [queryString]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        setLoading(true);
        await reload();
      } catch {
        if (!cancelled) setData({ page: 1, pageSize: 50, total: 0, items: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const patchProposal = async (id: string, body: { status?: ProposalItem["status"]; note?: string | null }) => {
    setBusyId(id);
    try {
      await fetchApi(`/api/proposals/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      await reload();
    } finally {
      setBusyId(null);
    }
  };

  const buildUrl = (status: string | null) => {
    const params = new URLSearchParams(search.toString());
    if (status) params.set("status", status);
    else params.delete("status");
    return `/proposals?${params.toString()}`;
  };

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-[22px] font-medium leading-[1.2] text-[#171A20]">提案审批</h1>
        <p className="text-[14px] text-[#393C41]">AI 提交待授权事项；同意后 Agent 拉取即可继续执行。</p>
      </header>

      <div className="flex flex-wrap gap-2 text-[14px]">
        <a href={buildUrl(null)} className="text-[#3E6AE1]">
          全部
        </a>
        <span className="text-[#EEEEEE]">|</span>
        <a href={buildUrl("PENDING")} className="text-[#3E6AE1]">
          待审核
        </a>
        <span className="text-[#EEEEEE]">|</span>
        <a href={buildUrl("APPROVED")} className="text-[#3E6AE1]">
          已同意
        </a>
        <span className="text-[#EEEEEE]">|</span>
        <a href={buildUrl("REJECTED")} className="text-[#3E6AE1]">
          已拒绝
        </a>
        <span className="text-[#EEEEEE]">|</span>
        <a href={buildUrl("WITHDRAWN")} className="text-[#3E6AE1]">
          已撤回
        </a>
      </div>

      <p className="text-[14px] text-[#5C5E62]">
        共 {data.total} 条 {loading ? "（加载中）" : ""}
      </p>

      <div className="grid gap-4">
        {data.items.map((item) => (
          <div key={item.id} className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-medium text-[#171A20]">{item.title}</h2>
                <p className="mt-1 text-[12px] text-[#5C5E62]">{statusLabel[item.status]}</p>
              </div>
              {item.status === "PENDING" ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void patchProposal(item.id, { status: "APPROVED" })}
                    className="min-h-9 rounded-[4px] bg-[#3E6AE1] px-3 text-[14px] font-medium text-white disabled:opacity-50"
                  >
                    同意
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void patchProposal(item.id, { status: "REJECTED" })}
                    className="min-h-9 rounded-[4px] border border-[#EEEEEE] px-3 text-[14px] text-[#393C41] disabled:opacity-50"
                  >
                    拒绝
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void patchProposal(item.id, { status: "WITHDRAWN" })}
                    className="min-h-9 rounded-[4px] border border-[#EEEEEE] px-3 text-[14px] text-[#393C41] disabled:opacity-50"
                  >
                    撤回
                  </button>
                </div>
              ) : null}
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-[4px] bg-[#F4F4F4] p-3 text-[14px] text-[#393C41]">{item.body}</pre>
            <div className="mt-3 space-y-2">
              <label className="block text-[12px] text-[#5C5E62]" htmlFor={`note-${item.id}`}>
                备注 / 修正说明
              </label>
              <textarea
                id={`note-${item.id}`}
                rows={2}
                className="w-full rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[14px] text-[#393C41]"
                defaultValue={item.note ?? ""}
                onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
              />
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() =>
                  void patchProposal(item.id, {
                    note: notes[item.id] !== undefined ? notes[item.id] : item.note,
                  })
                }
                className="rounded-[4px] border border-[#EEEEEE] px-3 py-2 text-[14px] text-[#393C41] disabled:opacity-50"
              >
                保存备注
              </button>
            </div>
            <p className="mt-2 text-[12px] text-[#8E8E8E]">ID: {item.id}</p>
          </div>
        ))}
      </div>

      {data.items.length === 0 ? <div className="text-[14px] text-[#8E8E8E]">暂无提案。</div> : null}
    </div>
  );
}
