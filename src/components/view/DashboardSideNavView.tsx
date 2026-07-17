import React, { useState } from "react";
import type { T_SIDENAV } from "../../constants/commonTypes";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { COLOR } from "../../utils/colors";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import ProfileHeaderView from "./ProfileHeaderView";
import { ChevronDown } from "lucide-react";

const DashboardSideNavView: React.FC<{
  nav_data: T_SIDENAV[];
  isSideBarOpen: boolean;
}> = ({ nav_data, isSideBarOpen }) => {
  const { email, first_name, last_name, photo, student_Detail, username } =
    useSelector((state: RootState) => state.authSlice);
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const isChildActive = (nav: T_SIDENAV) =>
    nav.children?.some((child) => location.pathname === child.path) ?? false;
  const displayName =
    [
      student_Detail?.given_name ?? first_name,
      student_Detail?.family_name ?? last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    username ||
    email;

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <div
        style={{ backgroundColor: COLOR.bg }}
        className="w-full max-w-full min-w-full h-full  py-5 px-4  flex flex-col "
      >
        {nav_data?.map((nav, i) => {
          const hasChildren = Boolean(nav.children?.length);
          const isParentActive = location.pathname === nav.path || isChildActive(nav);
          const isOpen = openMenus[nav.path] ?? isChildActive(nav);

          if (hasChildren) {
            return (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => {
                    if (!isSideBarOpen) {
                      navigate(nav.children?.[0]?.path ?? nav.path);
                      return;
                    }

                    setOpenMenus((prev) => ({
                      ...prev,
                      [nav.path]: !isOpen,
                    }));
                  }}
                  className={`flex w-full ${!isSideBarOpen ? "justify-center" : "justify-between gap-4 pl-2 pr-2"} items-center py-2 my-2 rounded-md`}
                  style={{
                    backgroundColor: isParentActive ? COLOR.hoverNav : "",
                  }}
                >
                  <span className="flex items-center gap-4">
                    <span>{nav.icon(isParentActive)}</span>
                    {isSideBarOpen && (
                      <h3
                        style={{
                          color: COLOR.white,
                          opacity: isParentActive ? 1 : 0.4,
                        }}
                        className="font-dm-sans md:text-[14px] text-[16px]"
                      >
                        {nav.title}
                      </h3>
                    )}
                  </span>
                  {isSideBarOpen && (
                    <ChevronDown
                      size={16}
                      className={`text-white/70 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                {isSideBarOpen && isOpen && (
                  <div className="ml-8 border-l border-white/15 pl-3">
                    {nav.children?.map((child, childIndex) => (
                      <NavLink
                        to={child.path}
                        key={`${child.path}-${childIndex}`}
                        end
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-md py-2 pl-2 my-1 ${
                            isActive ? "" : ""
                          }`
                        }
                        style={({ isActive }) => ({
                          backgroundColor: isActive ? COLOR.hoverNav : "",
                        })}
                      >
                        {({ isActive }) => (
                          <>
                            <span>{child.icon(isActive)}</span>
                            <h3
                              style={{
                                color: COLOR.white,
                                opacity: isActive ? 1 : 0.55,
                              }}
                              className="font-dm-sans text-[13px]"
                            >
                              {child.title}
                            </h3>
                          </>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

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
            userName={displayName}
            photo={photo}
            isSideBarOpen={isSideBarOpen}
          />
        </section>
      </div>
    </div>
  );
};

export default DashboardSideNavView;
