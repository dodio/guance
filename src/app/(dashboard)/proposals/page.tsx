import { Suspense } from "react";
import { ProposalsListClient } from "@/components/proposals/ProposalsListClient";

export default function ProposalsPage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[#8E8E8E]">加载提案...</div>}>
      <ProposalsListClient />
    </Suspense>
  );
}
