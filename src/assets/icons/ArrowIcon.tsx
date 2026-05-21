import * as React from "react";
export const ArrowIcon = (props: React.SVGAttributes<SVGSVGElement>) => (
  <svg width={16} height={16} viewBox="0 0 16 16" fill="none" {...props}>
    <path
      d="M7.48726 3.56924L11.921 8.003L7.48726 12.4368M3.68689 3.56924L8.12065 8.00301L3.68689 12.4368"
      stroke={props.color}
    />
  </svg>
);
