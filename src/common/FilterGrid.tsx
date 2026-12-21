import React from "react";

export interface FilterGridProps {
  children: React.ReactNode;
  className?: string;
}

export const FilterGrid: React.FC<FilterGridProps> = ({
  children,
  className = "",
}) => (
  <div
    className={`grid grid-cols-1 sm:grid-cols-2 gap-4 items-start [&>*]:min-w-0 ${className}`.trim()}
  >
    {children}
  </div>
);

export default FilterGrid;
