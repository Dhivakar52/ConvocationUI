import * as React from "react";
export const BalanceIcon = (props: React.SVGAttributes<SVGSVGElement>) => (
  <svg width={22} height={22} viewBox="0 0 22 22" fill="none" {...props}>
    <path
      d="M18.333 4.58337H3.66634C2.65382 4.58337 1.83301 5.40419 1.83301 6.41671V15.5834C1.83301 16.5959 2.65382 17.4167 3.66634 17.4167H18.333C19.3455 17.4167 20.1663 16.5959 20.1663 15.5834V6.41671C20.1663 5.40419 19.3455 4.58337 18.333 4.58337Z"
      stroke={props.color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.83301 9.16663H20.1663"
      stroke={props.color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
