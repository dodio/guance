"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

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

  const selected = useMemo(() => options.find((item) => item.value === value), [options, value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
      <PopoverContent className="p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isActive = option.value === value;
                return (
                  <CommandItem
                    key={option.value}
                    value={`${option.value} ${option.label}`}
                    onSelect={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <span className="truncate">{option.label}</span>
                    <Check className={cn("ml-auto size-4", isActive ? "opacity-100 text-[#3E6AE1]" : "opacity-0")} />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
