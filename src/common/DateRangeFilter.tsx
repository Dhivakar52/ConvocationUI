import React from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import { ArrowRight, X } from "lucide-react";

export interface DateRangeFilterProps {
  fromDate?: string;
  toDate?: string;
  onFromDateChange: (date: string) => void;
  onToDateChange: (date: string) => void;
  onClear?: () => void;
  className?: string;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  fromDate = "",
  toDate = "",
  onFromDateChange,
  onToDateChange,
  onClear,
  className = "",
}) => {
  const hasValue = Boolean(fromDate || toDate);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFromDateChange("");
    onToDateChange("");
    onClear?.();
  };

  return (
    <div className={`inline-flex items-center gap-2 max-w-full shrink-0 ${className}`.trim()}>
      <DatePicker
        value={fromDate ? dayjs(fromDate) : null}
        onChange={(d) => onFromDateChange(d ? d.format("YYYY-MM-DD") : "")}
        placeholder="From Date"
        disabledDate={(current) =>
          Boolean(toDate && current && current.isAfter(dayjs(toDate), "day"))
        }
        className="w-36"
        allowClear={false}
      />

      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 pointer-events-none" />

      <DatePicker
        value={toDate ? dayjs(toDate) : null}
        onChange={(d) => onToDateChange(d ? d.format("YYYY-MM-DD") : "")}
        placeholder="To Date"
        disabledDate={(current) =>
          Boolean(fromDate && current && current.isBefore(dayjs(fromDate), "day"))
        }
        className="w-36"
        allowClear={false}
      />

      {hasValue && (
        <button
          type="button"
          onClick={handleClear}
          className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          title="Clear date range"
          aria-label="Clear date range"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default DateRangeFilter;
