import * as React from "react";
const VerifiedIcon = (props: React.SVGAttributes<SVGSVGElement>) => (
  <svg
    width={props.height}
    height={props.height}
    viewBox="0 0 14 14"
    fill="none"
    {...props}
  >
    <path
      d="M13.3711 5.703C13.668 7.16006 13.4564 8.67487 12.7716 9.99481C12.0868 11.3147 10.9702 12.36 9.60798 12.9563C8.24578 13.5527 6.72032 13.664 5.28599 13.2717C3.85166 12.8794 2.59517 12.0073 1.72604 10.8007C0.856916 9.59412 0.427696 8.12607 0.509961 6.64134C0.592225 5.15661 1.181 3.74496 2.1781 2.6418C3.1752 1.53863 4.52036 0.810642 5.98925 0.579221C7.45813 0.347801 8.96196 0.626943 10.2499 1.3701"
      stroke="#136E0D"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.04883 6.35293L6.99912 8.30322L13.5001 1.80225"
      stroke="#136E0D"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default VerifiedIcon;
