"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type SearchableSelectOption = {
  value: string;
  label: string;
};

type SearchableSelectProps = {
  value: string;
  options: SearchableSelectOption[];
  onChange: (value: string) => void;
  triggerPlaceholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  ariaLabel?: string;
};

export function SearchableSelect({
  value,
  options,
  onChange,
  triggerPlaceholder = "请选择",
  searchPlaceholder = "搜索...",
  emptyText = "无匹配项",
  ariaLabel,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = useMemo(() => options.find((item) => item.value === value), [options, value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((item) => item.label.toLowerCase().includes(q) || item.value.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
      modal={false}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          role="combobox"
          aria-expanded={open}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-[4px] border border-[#EEEEEE] bg-white px-3 py-2 text-[16px] text-[#171A20] outline-none transition-colors focus-visible:border-[#3E6AE1] md:text-[14px]"
        >
          <span className={cn("truncate text-left", selected ? "text-[#171A20]" : "text-[#8E8E8E]")}>
            {selected?.label ?? triggerPlaceholder}
          </span>
          <ChevronDown className="size-4 shrink-0 text-[#5C5E62]" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="p-0" onOpenAutoFocus={(event) => event.preventDefault()}>
        <div className="flex items-center border-b border-[#EEEEEE] px-3">
          <Search className="mr-2 size-4 shrink-0 text-[#8E8E8E]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="flex h-10 w-full bg-transparent py-2 text-[16px] outline-none placeholder:text-[#8E8E8E] md:text-[14px]"
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-1" role="listbox">
          {filtered.length === 0 ? (
            <p className="py-3 text-center text-[14px] text-[#8E8E8E]">{emptyText}</p>
          ) : (
            filtered.map((option) => {
              const isActive = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="relative flex w-full cursor-default items-center gap-2 rounded-[4px] px-2 py-2 text-left text-[16px] text-[#171A20] outline-none hover:bg-[#F4F4F4] md:text-[14px]"
                >
                  <span className="truncate">{option.label}</span>
                  <Check className={cn("ml-auto size-4", isActive ? "opacity-100 text-[#3E6AE1]" : "opacity-0")} />
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
