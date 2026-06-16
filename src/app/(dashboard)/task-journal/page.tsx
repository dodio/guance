import { Suspense } from "react";
import { TaskJournalListClient } from "@/components/task-journal/TaskJournalListClient";

export default function TaskJournalPage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[#8E8E8E]">加载事项列表...</div>}>
      <TaskJournalListClient />
    </Suspense>
  );
}
