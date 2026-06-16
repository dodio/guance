import { Suspense } from "react";
import { ReportsListClient } from "@/components/reports/ReportsListClient";

export default function ReportsPage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[#8E8E8E]">加载报告列表...</div>}>
      <ReportsListClient />
    </Suspense>
  );
}
