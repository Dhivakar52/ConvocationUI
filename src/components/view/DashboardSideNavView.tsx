import React, { useState } from "react";
import type { T_SIDENAV } from "../../constants/commonTypes";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { COLOR } from "../../utils/colors";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import ProfileHeaderView from "./ProfileHeaderView";
import { ChevronDown } from "lucide-react";
import {
  getStudentDetailRecord,
  getStudentImageSource,
} from "../../utils/studentDetail";

const DashboardSideNavView: React.FC<{
  nav_data: T_SIDENAV[];
  isSideBarOpen: boolean;
  onNavigate?: () => void;
}> = ({ nav_data, isSideBarOpen, onNavigate }) => {
  const {
    email,
    first_name,
    last_name,
    photo,
    student_Detail,
    username,
    studentDetailWithCredentialResponse,
  } = useSelector((state: RootState) => state.authSlice);
  const endpointStudent = getStudentDetailRecord(
    studentDetailWithCredentialResponse,
  );
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const isChildActive = (nav: T_SIDENAV) =>
    nav.children?.some((child) => location.pathname === child.path) ?? false;
  const displayName =
    endpointStudent?.student_name ||
    [endpointStudent?.first_name, endpointStudent?.last_name]
      .filter(Boolean)
      .join(" ") ||
    [student_Detail?.given_name ?? first_name, student_Detail?.family_name ?? last_name]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    username ||
    email;
  const displayEmail =
    endpointStudent?.officialmail_id || endpointStudent?.personalmail_id || email;
  const displayPhoto =
    getStudentImageSource(
      endpointStudent?.photo_base64 ||
        endpointStudent?.photo ||
        student_Detail?.portrait ||
        photo,
    ) || photo;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div
        style={{ backgroundColor: COLOR.bg }}
        className="scroll-none flex min-h-0 w-full min-w-full max-w-full flex-1 flex-col overflow-y-auto px-3 py-3"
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
                  aria-label={nav.title}
                  aria-expanded={isSideBarOpen && isOpen}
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
                  className={`flex w-full ${!isSideBarOpen ? "justify-center" : "justify-between gap-3 px-2"} items-center py-1.5 my-1.5 rounded-md`}
                  style={{
                    backgroundColor: isParentActive ? COLOR.hoverNav : "",
                  }}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {nav.icon(isParentActive)}
                    </span>
                    {isSideBarOpen && (
                      <h3
                        style={{
                          color: COLOR.white,
                          opacity: isParentActive ? 1 : 0.4,
                        }}
                        className="text-left font-dm-sans text-[13px]"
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
                        onClick={onNavigate}
                        key={`${child.path}-${childIndex}`}
                        end
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-md py-1.5 pl-2 my-1 ${
                            isActive ? "" : ""
                          }`
                        }
                        style={({ isActive }) => ({
                          backgroundColor: isActive ? COLOR.hoverNav : "",
                        })}
                      >
                        {({ isActive }) => (
                          <>
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                              {child.icon(isActive)}
                            </span>
                            <h3
                              style={{
                                color: COLOR.white,
                                opacity: isActive ? 1 : 0.55,
                              }}
                              className="font-dm-sans text-[12px]"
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
              aria-label={nav.title}
              onClick={onNavigate}
              key={i}
              end
              className={({ isActive }) => {
                const baseClass = `flex ${!isSideBarOpen ? "justify-center" : "justify-start gap-3 px-2"} items-center py-1.5 my-1.5`;
                if (isActive) {
                  return `flex ${!isSideBarOpen ? "justify-center" : "justify-start gap-3 px-2"} items-center py-1.5 my-1.5 rounded-md`;
                }
                return baseClass;
              }}
              style={({ isActive }) => ({
                backgroundColor: isActive ? COLOR.hoverNav : "",
              })}
            >
              {({ isActive }) => (
                <>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                    {nav.icon(isActive)}
                  </span>
                  <h3
                    style={{
                      color: COLOR.white,
                      opacity: isActive ? 1 : 0.4,
                    }}
                    className="font-dm-sans text-[13px]"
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
        className="relative z-20 mt-auto flex min-h-[82px] w-full shrink-0 items-center justify-start bg-[#0A192E] px-3 py-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-6px_16px_rgba(0,0,0,0.16)] sm:min-h-[86px]"
        style={{
          borderTop: "1px solid rgba(255,255,255,0.35)",
        }}
      >
        <section className="w-full min-w-0">
          <ProfileHeaderView
            email={displayEmail ?? undefined}
            userName={displayName}
            photo={displayPhoto}
            isSideBarOpen={isSideBarOpen}
          />
        </section>
      </div>
    </div>
  );
};

export default DashboardSideNavView;
