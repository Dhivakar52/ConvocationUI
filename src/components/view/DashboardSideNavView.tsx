import React from "react";
import type { T_SIDENAV } from "../../constants/commonTypes";
import { NavLink } from "react-router-dom";
import { COLOR } from "../../utils/colors";

const DashboardSideNavView: React.FC<{
  nav_data: T_SIDENAV[];
  isSideBarOpen: boolean;
}> = ({ nav_data, isSideBarOpen }) => {
  return (
    <div className="w-full h-full bg-white">
      <div className="w-full max-w-full min-w-full h-[60%] bg-white py-5 px-4  flex flex-col">
        {nav_data?.map((nav, i) => {
          return (
            <NavLink
              to={nav.path}
              key={i}
              end
              className={({ isActive }) => {
                const baseClass = `flex ${!isSideBarOpen ? "justify-center" : "justify-start gap-4 pl-2"} items-center  py-2 my-2`;
                if (isActive) {
                  return `flex ${!isSideBarOpen ? "justify-center" : "justify-start pl-2 gap-4"} items-center   py-2 my-2 bg-dark-blue rounded-md`;
                }
                return baseClass;
              }}
            >
              {({ isActive }) => (
                <>
                  <span>{nav.icon(isActive)}</span>
                  <h3
                    style={{
                      color: isActive ? COLOR.white : COLOR.black,
                    }}
                    className="font-dm-sans md:text-[14px] text-[16px]"
                  >
                    {isSideBarOpen && nav.title}
                  </h3>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardSideNavView;
