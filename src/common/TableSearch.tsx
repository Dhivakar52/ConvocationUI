import { useEffect, useRef, useState } from "react";
import { ConfigProvider, Input } from "antd";
import { Search } from "lucide-react";
import { COLOR } from "../utils/colors";

export interface TableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
  inputClassName?: string;
  allowClear?: boolean;
}

export const TableSearch: React.FC<TableSearchProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  delay = 300,
  className = "",
  inputClassName = "",
  allowClear = true,
}) => {
  const [prevPropValue, setPrevPropValue] = useState(value);
  const [inputValue, setInputValue] = useState(value);
  const timeoutRef = useRef<number | null>(null);

  if (value !== prevPropValue) {
    setPrevPropValue(value);
    setInputValue(value);
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const scheduleChange = (nextValue: string, immediate = false) => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (immediate || delay <= 0) {
      onChange(nextValue);
      return;
    }

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      onChange(nextValue);
    }, delay);
  };

  return (
    <div className={`w-full min-w-0 ${className}`.trim()}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: COLOR.darkBlue,
            borderRadius: 8,
            fontFamily: '"DM Sans", sans-serif',
          },
        }}
      >
        <Input
          value={inputValue}
          onChange={(e) => {
            const next = e.target.value;
            setInputValue(next);
            scheduleChange(next, next === "");
          }}
          placeholder={placeholder}
          allowClear={allowClear}
          prefix={<Search className="w-4 h-4 text-slate-400 mr-1" aria-hidden="true" />}
          aria-label={placeholder}
          className={`h-9 text-xs text-slate-800 ${inputClassName}`.trim()}
          styles={{
            input: {
              fontSize: 13,
            },
          }}
        />
      </ConfigProvider>
    </div>
  );
};

export default TableSearch;
