"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/overview", label: "总览" },
  { href: "/reports", label: "研究报告" },
  { href: "/task-journal", label: "事项" },
  { href: "/proposals", label: "提案审批" },
];

const SKILL_HREF = "/skills/guance-service.md";

export function TopNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const baseItemClass =
    "inline-flex h-9 items-center justify-center rounded-[4px] px-4 text-[14px] font-medium text-center text-[#5C5E62] transition-colors duration-300 hover:bg-[#F4F4F4] hover:text-[#171A20]";

  return (
    <header className="sticky top-0 z-30 border-b border-[#EEEEEE] bg-[rgba(255,255,255,0.75)] backdrop-blur-sm">
      <div className="mx-auto w-full max-w-[1383px] px-4 py-3 md:px-10 md:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[16px] font-medium leading-[1.18] text-[#171A20] md:text-[17px]">观策</span>
            <span className="text-[12px] font-normal leading-[1.43] text-[#5C5E62] md:text-[14px]">Guance</span>
          </div>

          <button
            type="button"
            className="inline-flex h-9 items-center justify-center rounded-[4px] border border-[#EEEEEE] px-3 text-[13px] font-medium text-[#393C41] transition-colors hover:bg-[#F4F4F4] md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="topnav-mobile-menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? "关闭" : "菜单"}
          </button>

          <nav className="hidden flex-wrap items-center gap-2 md:flex">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    active
                      ? `${baseItemClass} bg-[#F4F4F4] text-[#171A20]`
                      : baseItemClass
                  }
                >
                  <span className="block leading-none">{item.label}</span>
                </Link>
              );
            })}
            <a
              href={SKILL_HREF}
              target="_blank"
              rel="noopener noreferrer"
              title={SKILL_HREF}
              className={baseItemClass}
            >
              <span className="block leading-none">Skill</span>
            </a>
          </nav>
        </div>

        {mobileOpen ? (
          <nav
            id="topnav-mobile-menu"
            className="mt-3 grid gap-2 rounded-[4px] border border-[#EEEEEE] bg-white p-2 md:hidden"
          >
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={
                  active
                    ? "inline-flex h-10 items-center rounded-[4px] bg-[#F4F4F4] px-3 text-[14px] font-medium text-[#171A20]"
                    : "inline-flex h-10 items-center rounded-[4px] px-3 text-[14px] font-medium text-[#5C5E62] transition-colors hover:bg-[#F4F4F4] hover:text-[#171A20]"
                }
              >
                {item.label}
              </Link>
              );
            })}
            <a
              href={SKILL_HREF}
              target="_blank"
              rel="noopener noreferrer"
              title={SKILL_HREF}
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 items-center rounded-[4px] px-3 text-[14px] font-medium text-[#5C5E62] transition-colors hover:bg-[#F4F4F4] hover:text-[#171A20]"
            >
              Skill
            </a>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
