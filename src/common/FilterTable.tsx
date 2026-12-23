import React, { useState } from "react";
import { Popover, Tag } from "antd";
import { Check, Filter } from "lucide-react";

export interface FilterOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface FilterTableProps {
  options: FilterOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  className?: string;
  buttonLabel?: string;
  iconOnly?: boolean;
  showSelectedTags?: boolean;
}

export const FilterTable: React.FC<FilterTableProps> = ({
  options,
  selected,
  onChange,
  className = "",
  buttonLabel = "Filter",
  iconOnly = false,
  showSelectedTags = true,
}) => {
  const [open, setOpen] = useState(false);
  const isIconOnly = iconOnly || !buttonLabel;

  const toggleFilter = (filterId: string) => {
    if (selected.includes(filterId)) {
      onChange(selected.filter((id) => id !== filterId));
    } else {
      onChange([...selected, filterId]);
    }
  };

  const clearAll = () => {
    onChange([]);
  };

  const content = (
    <div className="w-56">
      <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-slate-100">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Filters
        </span>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-[#00458f] hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-1 max-h-52 overflow-y-auto">
        {options.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggleFilter(option.id)}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer text-left ${
                isSelected
                  ? "bg-[#eff6ff] text-[#00458f] font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {option.icon}
                <span className="truncate">{option.label}</span>
              </span>
              {isSelected && <Check className="w-3.5 h-3.5 text-[#00458f] shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`.trim()}>
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger="click"
        placement="bottomRight"
        content={content}
        arrow={false}
      >
        <button
          type="button"
          className={`h-9 ${isIconOnly ? "w-9 justify-center px-0" : "px-3 gap-1.5"} relative flex items-center border rounded-lg transition-all text-xs font-medium cursor-pointer shadow-xs ${
            selected.length > 0
              ? "border-[#00458f] bg-[#eff6ff] text-[#00458f] font-semibold"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
          title={buttonLabel || "Filter"}
          aria-label={buttonLabel || "Filter"}
          aria-expanded={open}
        >
          <Filter className="h-4 w-4" />
          {!isIconOnly && <span>{buttonLabel}</span>}
          {selected.length > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full bg-[#00458f] text-white text-[10px] font-bold leading-none ${
                isIconOnly ? "absolute -top-1.5 -right-1.5 min-w-[16px] text-center" : ""
              }`}
            >
              {selected.length}
            </span>
          )}
        </button>
      </Popover>

      {showSelectedTags &&
        selected.map((id) => {
          const option = options.find((o) => o.id === id);
          if (!option) return null;
          return (
            <Tag
              key={id}
              closable
              onClose={(e) => {
                e.preventDefault();
                toggleFilter(id);
              }}
              className="!m-0 inline-flex items-center gap-1 rounded-[4px] border-[#bfdbfe] bg-[#eff6ff] text-[#00458f] text-xs font-medium"
            >
              {option.icon}
              {option.label}
            </Tag>
          );
        })}
    </div>
  );
};

export default FilterTable;
