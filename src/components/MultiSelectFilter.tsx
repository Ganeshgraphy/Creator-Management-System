import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface MultiSelectFilterProps {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder: string;
  searchPlaceholder?: string;
  className?: string;
  showSelectAll?: boolean;
}

export default function MultiSelectFilter({
  options,
  selected,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  className,
  showSelectAll = false
}: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (value: string) => {
    const normalized = value.trim();
    const newSelected = selected.includes(normalized)
      ? selected.filter(item => item !== normalized)
      : [...selected, normalized];
    console.debug("MultiSelectFilter: selecting", { value: normalized, prev: selected, next: newSelected });
    onChange(newSelected);
  };

  // Deduplicate options by label (case/whitespace-insensitive) and sort
  const uniqueOptions = Array.from(
    options.reduce((map, opt) => {
      const key = opt.label.toLowerCase().replace(/\s+/g, " ").trim();
      if (!map.has(key)) map.set(key, { value: opt.value.trim(), label: opt.label.trim() });
      return map;
    }, new Map<string, { value: string; label: string }>())
  )
    .map(([_, opt]) => opt)
    .sort((a, b) => a.label.localeCompare(b.label));

  const allValues = uniqueOptions.map(opt => opt.value);
  const isAllSelected = allValues.length > 0 && allValues.every(val => selected.includes(val));

  const handleSelectAll = () => {
    if (isAllSelected) {
      // Remove all of these unique options from parent selection
      onChange(selected.filter(val => !allValues.includes(val)));
    } else {
      // Add all of these unique options to selection (avoiding duplicates)
      const otherSelected = selected.filter(val => !allValues.includes(val));
      onChange([...otherSelected, ...allValues]);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-10 text-left font-medium border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition-all text-slate-700 dark:text-slate-300"
          >
            <span className="flex-1 truncate">
              {selected.length === 0 ? placeholder : `${selected.length} selected`}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50 text-slate-500" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="z-[100] pointer-events-auto w-full p-0 bg-popover shadow-xl border border-slate-200 dark:border-slate-800 rounded-xl" align="start">
          <Command className="rounded-xl">
            <CommandInput placeholder={searchPlaceholder} className="border-0 focus:ring-0 text-sm h-11" />
            <CommandEmpty className="text-xs text-muted-foreground p-3 text-center">No options found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto pointer-events-auto p-1.5 space-y-0.5">
              {showSelectAll && uniqueOptions.length > 0 && (
                <CommandItem
                  onSelect={handleSelectAll}
                  className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-primary dark:text-blue-400 hover:bg-primary/5 rounded-lg border-b border-slate-100 dark:border-slate-800/60 pb-2 mb-1.5"
                >
                  <div className="flex h-4 w-4 items-center justify-center rounded border border-primary/40 bg-slate-50 dark:bg-slate-900 transition-all">
                    {isAllSelected && <Check className="h-3 w-3 text-primary dark:text-blue-400 stroke-[3px]" />}
                  </div>
                  Select All
                </CommandItem>
              )}
              {uniqueOptions.map((option) => {
                const isItemSelect = selected.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                    className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-100/60 dark:hover:bg-slate-800/40 rounded-lg transition-colors"
                  >
                    <div className={cn(
                      "flex h-4 w-4 items-center justify-center rounded border transition-all",
                      isItemSelect
                        ? "border-primary bg-primary text-white"
                        : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                    )}>
                      {isItemSelect && <Check className="h-3 w-3 text-white stroke-[3px]" />}
                    </div>
                    <span className="truncate">{option.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}