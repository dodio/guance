"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/client-api";
import { ReportItem } from "@/lib/types";

/** 兼容旧链接：重定向到基于目录的报告阅览页 */
export default function LegacyReportViewRedirect() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!id) return;
      try {
        const row = await fetchApi<ReportItem>(`/api/reports/${id}`);
        if (cancelled) return;
        router.replace(`/reports/view?path=${encodeURIComponent(row.filepath)}`);
      } catch {
        router.replace("/reports");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  return <div className="text-[14px] text-[#8E8E8E]">跳转中…</div>;
}
