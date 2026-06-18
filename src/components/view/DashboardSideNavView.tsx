import React from "react";
import type { T_SIDENAV } from "../../constants/commonTypes";
import { NavLink } from "react-router-dom";
import { COLOR } from "../../utils/colors";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import ProfileHeaderView from "./ProfileHeaderView";

const DashboardSideNavView: React.FC<{
  nav_data: T_SIDENAV[];
  isSideBarOpen: boolean;
}> = ({ nav_data, isSideBarOpen }) => {
  const { email, photo, student_Detail } = useSelector(
    (state: RootState) => state.authSlice,
  );
  return (
    <div className="w-full h-full flex flex-col justify-between">
      <div
        style={{ backgroundColor: COLOR.bg }}
        className="w-full max-w-full min-w-full h-full  py-5 px-4  flex flex-col "
      >
        {nav_data?.map((nav, i) => {
          return (
            <NavLink
              to={nav.path}
              key={i}
              end
              className={({ isActive }) => {
                const baseClass = `flex ${!isSideBarOpen ? "justify-center" : "justify-start gap-4 pl-2"} items-center  py-2 my-2`;
                if (isActive) {
                  return `flex ${!isSideBarOpen ? "justify-center" : "justify-start pl-2 gap-4"} items-center   py-2 my-2  rounded-md`;
                }
                return baseClass;
              }}
              style={({ isActive }) => ({
                backgroundColor: isActive ? COLOR.hoverNav : "",
              })}
            >
              {({ isActive }) => (
                <>
                  <span>{nav.icon(isActive)}</span>
                  <h3
                    style={{
                      color: COLOR.white,
                      opacity: isActive ? 1 : 0.4,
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
      <div
        className="h-[200px] w-full flex  justify-start items-center"
        style={{
          borderTop: "0.5px solid white",
        }}
      >
        <section className="mx-auto">
          <ProfileHeaderView
            email={email}
            userName={student_Detail?.given_name}
            photo={photo}
            isSideBarOpen={isSideBarOpen}
          />
        </section>
      </div>
    </div>
  );
};

export default DashboardSideNavView;
