import * as React from "react";
export const BurgerIcon = (props: React.SVGAttributes<SVGSVGElement>) => (
  <svg width={18} height={12} viewBox="0 0 18 12" fill="none" {...props}>
    <path d="M0 12V10H18V12H0ZM0 7V5H18V7H0ZM0 2V0H18V2H0Z" fill="black" />
  </svg>
);
