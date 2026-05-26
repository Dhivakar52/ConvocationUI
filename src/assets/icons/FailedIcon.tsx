import * as React from "react";
const FailedIcon = (props: React.SVGAttributes<SVGSVGElement>) => (
  <svg
    width={props.height}
    height={props.height}
    viewBox="0 0 15 15"
    fill="none"
    {...props}
  >
    <g clipPath="url(#clip0_2350_4445)">
      <path
        d="M7.5 13.75C10.9518 13.75 13.75 10.9518 13.75 7.5C13.75 4.04822 10.9518 1.25 7.5 1.25C4.04822 1.25 1.25 4.04822 1.25 7.5C1.25 10.9518 4.04822 13.75 7.5 13.75Z"
        stroke="#E43816"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.375 5.625L5.625 9.375"
        stroke="#E43816"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.625 5.625L9.375 9.375"
        stroke="#E43816"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_2350_4445">
        <rect width={props.height} height={props.height} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default FailedIcon;
