"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/client-api";
import { ProposalItem, ReportItem, TaskJournalItem } from "@/lib/types";

export default function OverviewPage() {
  const [journals, setJournals] = useState<{ items: TaskJournalItem[]; total: number } | null>(null);
  const [reports, setReports] = useState<{ items: ReportItem[]; total: number } | null>(null);
  const [pendingProposals, setPendingProposals] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [journalResp, rep, pend] = await Promise.all([
          fetchApi<{ items: TaskJournalItem[]; total: number }>("/api/task-journals?page=1&pageSize=10"),
          fetchApi<{ items: ReportItem[]; total: number }>("/api/reports?page=1&pageSize=10"),
          fetchApi<{ items: ProposalItem[]; total: number }>("/api/proposals?status=PENDING&page=1&pageSize=1"),
        ]);
        if (cancelled) return;
        setJournals(journalResp);
        setReports(rep);
        setPendingProposals(pend.total);
      } catch {
        if (!cancelled) {
          setJournals({ items: [], total: 0 });
          setReports({ items: [], total: 0 });
          setPendingProposals(0);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeJournals = journals?.items.filter((item) => item.status === "IN_PROGRESS").length ?? 0;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-[40px] font-medium leading-[1.2] text-[#171A20]">观策总览</h1>
        <p className="text-[14px] font-normal leading-[1.43] text-[#393C41]">AI 数据展示与事项协作工作区。</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "进行中事项", value: activeJournals, href: "/task-journal?status=IN_PROGRESS" },
          { label: "报告总数", value: reports?.total ?? 0, href: "/reports" },
          { label: "待审核提案", value: pendingProposals, href: "/proposals?status=PENDING" },
        ].map((card) => (
          <Link key={card.label} href={card.href} className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
            <p className="text-[14px] font-normal text-[#5C5E62]">{card.label}</p>
            <p className="mt-2 text-[22px] font-medium text-[#171A20]">{card.value}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-medium text-[#171A20]">最近报告</h2>
            <Link href="/reports" className="text-[14px] text-[#3E6AE1]">
              查看全部
            </Link>
          </div>
          <ul className="space-y-2">
            {(reports?.items ?? []).slice(0, 5).map((item) => (
              <li key={item.id}>
                <a
                  href={`/reports/${item.id}/view`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14px] text-[#393C41] hover:text-[#171A20]"
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-medium text-[#171A20]">待处理提案</h2>
            <Link href="/proposals?status=PENDING" className="text-[14px] text-[#3E6AE1]">
              去审批
            </Link>
          </div>
          <p className="text-[14px] text-[#393C41]">
            当前待审核 <span className="font-medium text-[#171A20]">{pendingProposals}</span> 条。
          </p>
        </div>
      </section>
    </div>
  );
}
