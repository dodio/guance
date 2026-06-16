import { ReactNode } from "react";
import { TopNav } from "@/components/layout/TopNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <TopNav />
      <div className="mx-auto w-full max-w-[1383px] px-6 py-8 md:px-10">{children}</div>
    </div>
  );
}
